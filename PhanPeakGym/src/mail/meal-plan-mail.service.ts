import { Injectable, NotFoundException } from '@nestjs/common';
import { MailService } from './mail.service';
import { MailTemplateService, MealPlanEmailData } from './mail-template.service';
import { MealPlansService } from '../meal-plans/meal-plans.service';
import { ClientsService } from '../clients/clients.service';
import { MealPlan } from '../entities/meal-plan.entity';

@Injectable()
export class MealPlanMailService {
  constructor(
    private readonly mailService: MailService,
    private readonly templateService: MailTemplateService,
    private readonly mealPlansService: MealPlansService,
    private readonly clientsService: ClientsService,
  ) {}

  /**
   * Send meal plan email to client
   * @param mealPlanId Meal plan ID
   * @param clientEmail Optional: override client email (for testing)
   * @returns Promise with email info
   */
  async sendMealPlanToClient(
    mealPlanId: number,
    clientEmail?: string,
  ): Promise<{ success: boolean; messageId?: string; error?: string }> {
    try {
      // Get meal plan with all relations
      const mealPlan = await this.mealPlansService.findOne(mealPlanId);
      
      if (!mealPlan) {
        throw new NotFoundException('Meal plan not found');
      }

      // Get client information
      const client = await this.clientsService.findOne(mealPlan.client_id);

      if (!client) {
        throw new NotFoundException('Client not found');
      }

      // Use provided email or client email
      const email = clientEmail || client.email;

      if (!email) {
        throw new Error('Client email is not available');
      }

      // Prepare email data
      const emailData = this.prepareEmailData(mealPlan, client);

      // Generate email content
      const html = this.templateService.generateMealPlanEmail(emailData);
      const text = this.templateService.generateMealPlanEmailText(emailData);

      // Send email (no PDF attachment)
      const info = await this.mailService.sendMail({
        to: email,
        subject: `Thực đơn tuần ${mealPlan.week} - ${client.full_name}`,
        html,
        text,
      });

      return {
        success: true,
        messageId: info.messageId,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message || 'Failed to send email',
      };
    }
  }

  /**
   * Send meal plans to multiple clients
   * @param mealPlanIds Array of meal plan IDs
   * @returns Array of results
   */
  async sendMealPlansToClients(
    mealPlanIds: number[],
  ): Promise<Array<{ mealPlanId: number; success: boolean; messageId?: string; error?: string }>> {
    const results = await Promise.allSettled(
      mealPlanIds.map(async (mealPlanId) => {
        const result = await this.sendMealPlanToClient(mealPlanId);
        return { mealPlanId, ...result };
      }),
    );

    return results.map((result, index) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        return {
          mealPlanId: mealPlanIds[index],
          success: false,
          error: result.reason?.message || 'Unknown error',
        };
      }
    });
  }

  /**
   * Prepare email data from meal plan entity
   */
  private prepareEmailData(
    mealPlan: MealPlan,
    client: { full_name: string; email?: string },
  ): MealPlanEmailData {
    const ptName = mealPlan.created_by_user?.full_name || 'PT';

    // Group meals by day
    const mealsByDay: Record<string, Array<typeof mealPlan.items[0]>> = {};
    
    (mealPlan.items || []).forEach((item) => {
      if (!mealsByDay[item.day_of_week]) {
        mealsByDay[item.day_of_week] = [];
      }
      mealsByDay[item.day_of_week].push(item);
    });

    // Convert to email data format
    const dailyMeals = Object.entries(mealsByDay).map(([dayOfWeek, meals]) => ({
      dayOfWeek,
      meals: meals.map((meal) => ({
        mealType: meal.meal_type,
        name: meal.name,
        serving: meal.serving,
        time: meal.time,
        calories: meal.calories,
        protein: meal.protein,
        carbs: meal.carbs,
        fat: meal.fat,
        sodium: meal.sodium,
        note: meal.note,
      })),
    }));

    // Sort days by order
    const dayOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    dailyMeals.sort((a, b) => {
      return dayOrder.indexOf(a.dayOfWeek) - dayOrder.indexOf(b.dayOfWeek);
    });

    return {
      clientName: client.full_name,
      clientEmail: client.email || '',
      ptName,
      week: mealPlan.week,
      description: mealPlan.description,
      dailyMeals,
    };
  }
}
