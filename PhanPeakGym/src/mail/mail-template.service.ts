import { Injectable } from '@nestjs/common';

export interface TrainingProgramEmailData {
  clientName: string;
  clientEmail: string;
  ptName: string;
  week: number;
  description?: string;
  sections: Array<{
    sectionName: string;
    dayOfWeek: string;
    items: Array<{
      exerciseName: string;
      sets: number;
      reps: string;
      rpe?: number;
      rir?: number;
      tempo?: string;
      restSeconds?: number;
      note?: string;
    }>;
  }>;
}

export interface MealPlanEmailData {
  clientName: string;
  clientEmail: string;
  ptName: string;
  week: number;
  description?: string;
  dailyMeals: Array<{
    dayOfWeek: string;
    meals: Array<{
      mealType: string;
      name: string;
      serving?: string;
      time?: string;
      calories?: number;
      protein?: number;
      carbs?: number;
      fat?: number;
      sodium?: number;
      note?: string;
    }>;
  }>;
}

@Injectable()
export class MailTemplateService {
  /**
   * Generate HTML email template for training program
   * This method can be easily extended or replaced with a template engine
   */
  generateTrainingProgramEmail(data: TrainingProgramEmailData): string {
    const { clientName, ptName, week, description, sections } = data;

    const dayOfWeekMap: Record<string, string> = {
      monday: 'Thứ 2',
      tuesday: 'Thứ 3',
      wednesday: 'Thứ 4',
      thursday: 'Thứ 5',
      friday: 'Thứ 6',
      saturday: 'Thứ 7',
      sunday: 'Chủ nhật',
    };

    const sectionsHtml = sections
      .map((section) => {
        const dayName = dayOfWeekMap[section.dayOfWeek] || section.dayOfWeek;
        const itemsHtml = section.items
          .map((item, index) => {
            const details = [];
            if (item.rpe) details.push(`RPE: ${item.rpe}`);
            if (item.rir) details.push(`RIR: ${item.rir}`);
            if (item.tempo) details.push(`Tempo: ${item.tempo}`);
            if (item.restSeconds) details.push(`Nghỉ: ${item.restSeconds}s`);
            const detailsText = details.length > 0 ? ` (${details.join(', ')})` : '';

            return `
              <tr>
                <td style="padding: 8px; border-bottom: 1px solid #e0e0e0;">${index + 1}</td>
                <td style="padding: 8px; border-bottom: 1px solid #e0e0e0; font-weight: 600;">${item.exerciseName}</td>
                <td style="padding: 8px; border-bottom: 1px solid #e0e0e0;">${item.sets} x ${item.reps}${detailsText}</td>
                ${item.note ? `<td style="padding: 8px; border-bottom: 1px solid #e0e0e0; color: #666; font-size: 12px;">${item.note}</td>` : '<td style="padding: 8px; border-bottom: 1px solid #e0e0e0;">-</td>'}
              </tr>
            `;
          })
          .join('');

        return `
          <div style="margin-bottom: 30px;">
            <h3 style="color: #1976d2; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #1976d2;">
              ${dayName} - ${section.sectionName}
            </h3>
            <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
              <thead>
                <tr style="background-color: #f5f5f5;">
                  <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd; width: 40px;">#</th>
                  <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd;">Bài tập</th>
                  <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd;">Sets x Reps</th>
                  <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd;">Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>
          </div>
        `;
      })
      .join('');

    return `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Lịch tập tuần ${week}</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 0;">
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%); padding: 30px; text-align: center;">
      <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">🏋️ Lịch Tập Tuần ${week}</h1>
    </div>

    <!-- Content -->
    <div style="padding: 30px;">
      <p style="font-size: 16px; color: #333; margin-bottom: 20px;">
        Chào <strong>${clientName}</strong>,
      </p>
      
      <p style="font-size: 16px; color: #333; margin-bottom: 20px; line-height: 1.6;">
        Dưới đây là lịch tập của bạn cho tuần ${week} do <strong>${ptName}</strong> thiết kế.
        ${description ? `<br><br><em style="color: #666;">${description}</em>` : ''}
      </p>

      ${sectionsHtml}

      <div style="margin-top: 30px; padding: 20px; background-color: #f9f9f9; border-left: 4px solid #1976d2; border-radius: 4px;">
        <p style="margin: 0; color: #666; font-size: 14px; line-height: 1.6;">
          <strong>💡 Lưu ý:</strong><br>
          • Hãy tuân thủ đúng lịch tập để đạt kết quả tốt nhất<br>
          • Nghỉ ngơi đầy đủ giữa các buổi tập<br>
          • Uống đủ nước và ăn uống đúng cách<br>
          • Nếu có thắc mắc, vui lòng liên hệ với PT của bạn
        </p>
      </div>
    </div>

    <!-- Footer -->
    <div style="background-color: #f5f5f5; padding: 20px; text-align: center; border-top: 1px solid #e0e0e0;">
      <p style="margin: 0; color: #999; font-size: 12px;">
        Email này được gửi tự động từ hệ thống quản lý phòng gym.<br>
        Vui lòng không trả lời email này.
      </p>
    </div>
  </div>
</body>
</html>
    `.trim();
  }

  /**
   * Generate plain text version (fallback)
   */
  generateTrainingProgramEmailText(data: TrainingProgramEmailData): string {
    const { clientName, ptName, week, description, sections } = data;

    const dayOfWeekMap: Record<string, string> = {
      monday: 'Thứ 2',
      tuesday: 'Thứ 3',
      wednesday: 'Thứ 4',
      thursday: 'Thứ 5',
      friday: 'Thứ 6',
      saturday: 'Thứ 7',
      sunday: 'Chủ nhật',
    };

    let text = `LỊCH TẬP TUẦN ${week}\n\n`;
    text += `Chào ${clientName},\n\n`;
    text += `Dưới đây là lịch tập của bạn cho tuần ${week} do ${ptName} thiết kế.\n`;
    if (description) {
      text += `${description}\n\n`;
    }

    sections.forEach((section) => {
      const dayName = dayOfWeekMap[section.dayOfWeek] || section.dayOfWeek;
      text += `\n${dayName} - ${section.sectionName}\n`;
      text += `${'='.repeat(50)}\n`;
      
      section.items.forEach((item, index) => {
        text += `${index + 1}. ${item.exerciseName}\n`;
        text += `   Sets x Reps: ${item.sets} x ${item.reps}\n`;
        if (item.rpe) text += `   RPE: ${item.rpe}\n`;
        if (item.rir) text += `   RIR: ${item.rir}\n`;
        if (item.tempo) text += `   Tempo: ${item.tempo}\n`;
        if (item.restSeconds) text += `   Nghỉ: ${item.restSeconds}s\n`;
        if (item.note) text += `   Ghi chú: ${item.note}\n`;
        text += '\n';
      });
    });

    text += '\nLưu ý:\n';
    text += '- Hãy tuân thủ đúng lịch tập để đạt kết quả tốt nhất\n';
    text += '- Nghỉ ngơi đầy đủ giữa các buổi tập\n';
    text += '- Uống đủ nước và ăn uống đúng cách\n';
    text += '- Nếu có thắc mắc, vui lòng liên hệ với PT của bạn\n';

    return text;
  }

  /**
   * Generate HTML email template for meal plan
   */
  generateMealPlanEmail(data: MealPlanEmailData): string {
    const { clientName, ptName, week, description, dailyMeals } = data;

    const dayOfWeekMap: Record<string, string> = {
      monday: 'Thứ 2',
      tuesday: 'Thứ 3',
      wednesday: 'Thứ 4',
      thursday: 'Thứ 5',
      friday: 'Thứ 6',
      saturday: 'Thứ 7',
      sunday: 'Chủ nhật',
    };

    const mealTypeMap: Record<string, string> = {
      breakfast: '🌅 Bữa sáng',
      snack: '🍎 Bữa phụ',
      lunch: '🍱 Bữa trưa',
      pre_workout: '💪 Trước tập',
      post_workout: '🏋️ Sau tập',
      dinner: '🍽️ Bữa tối',
    };

    const dailyMealsHtml = dailyMeals
      .map((day) => {
        const dayName = dayOfWeekMap[day.dayOfWeek] || day.dayOfWeek;
        const mealsHtml = day.meals
          .sort((a, b) => {
            // Sort by time if available
            if (a.time && b.time) {
              return a.time.localeCompare(b.time);
            }
            // Sort by meal type order
            const order = ['breakfast', 'snack', 'lunch', 'pre_workout', 'post_workout', 'dinner'];
            return order.indexOf(a.mealType) - order.indexOf(b.mealType);
          })
          .map((meal) => {
            const mealTypeLabel = mealTypeMap[meal.mealType] || meal.mealType;
            const timeDisplay = meal.time ? `<strong>⏰ ${meal.time}</strong>` : '';
            const servingDisplay = meal.serving ? `<p style="margin: 5px 0; color: #666; font-size: 14px;">📏 Khẩu phần: ${meal.serving}</p>` : '';
            
            const nutritionHtml = [];
            if (meal.calories) nutritionHtml.push(`<span style="margin-right: 15px;"><strong>Calories:</strong> ${meal.calories} kcal</span>`);
            if (meal.protein) nutritionHtml.push(`<span style="margin-right: 15px;"><strong>Protein:</strong> ${meal.protein}g</span>`);
            if (meal.carbs) nutritionHtml.push(`<span style="margin-right: 15px;"><strong>Carbs:</strong> ${meal.carbs}g</span>`);
            if (meal.fat) nutritionHtml.push(`<span style="margin-right: 15px;"><strong>Fat:</strong> ${meal.fat}g</span>`);
            if (meal.sodium) nutritionHtml.push(`<span style="margin-right: 15px;"><strong>Sodium:</strong> ${meal.sodium}mg</span>`);
            
            const nutritionDisplay = nutritionHtml.length > 0 
              ? `<div style="margin-top: 10px; padding: 10px; background-color: #f9f9f9; border-radius: 4px; font-size: 13px; color: #555;">${nutritionHtml.join('')}</div>` 
              : '';
            
            const noteDisplay = meal.note ? `<p style="margin-top: 5px; color: #666; font-size: 13px; font-style: italic;">💡 ${meal.note}</p>` : '';

            return `
              <div style="margin-bottom: 20px; padding: 15px; background-color: #ffffff; border-left: 4px solid #4caf50; border-radius: 4px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                  <h3 style="margin: 0; color: #333; font-size: 16px;">${mealTypeLabel}</h3>
                  ${timeDisplay}
                </div>
                <h4 style="margin: 10px 0; color: #1976d2; font-size: 18px;">${meal.name}</h4>
                ${servingDisplay}
                ${nutritionDisplay}
                ${noteDisplay}
              </div>
            `;
          })
          .join('');

        return `
          <div style="margin-bottom: 30px;">
            <h2 style="color: #1976d2; font-size: 20px; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #e0e0e0;">
              ${dayName}
            </h2>
            ${mealsHtml}
          </div>
        `;
      })
      .join('');

    return `
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Thực đơn tuần ${week}</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 0;">
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #4caf50 0%, #388e3c 100%); padding: 30px; text-align: center;">
      <h1 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: 600;">🍽️ Thực Đơn Tuần ${week}</h1>
    </div>

    <!-- Content -->
    <div style="padding: 30px;">
      <p style="font-size: 16px; color: #333; margin-bottom: 20px;">
        Chào <strong>${clientName}</strong>,
      </p>
      
      <p style="font-size: 16px; color: #333; margin-bottom: 20px; line-height: 1.6;">
        Dưới đây là thực đơn dinh dưỡng của bạn cho tuần ${week} do <strong>${ptName}</strong> thiết kế.
        ${description ? `<br><br><em style="color: #666;">${description}</em>` : ''}
      </p>

      ${dailyMealsHtml}

      <div style="margin-top: 30px; padding: 20px; background-color: #f9f9f9; border-left: 4px solid #4caf50; border-radius: 4px;">
        <p style="margin: 0; color: #666; font-size: 14px; line-height: 1.6;">
          <strong>💡 Lưu ý:</strong><br>
          • Hãy tuân thủ đúng thực đơn để đạt kết quả tốt nhất<br>
          • Ăn đúng giờ và đúng khẩu phần<br>
          • Uống đủ nước (2-3 lít/ngày)<br>
          • Kết hợp với lịch tập để có kết quả tối ưu<br>
          • Nếu có thắc mắc, vui lòng liên hệ với PT của bạn
        </p>
      </div>
    </div>

    <!-- Footer -->
    <div style="background-color: #f5f5f5; padding: 20px; text-align: center; border-top: 1px solid #e0e0e0;">
      <p style="margin: 0; color: #999; font-size: 12px;">
        Email này được gửi tự động từ hệ thống quản lý phòng gym.<br>
        Vui lòng không trả lời email này.
      </p>
    </div>
  </div>
</body>
</html>
    `;
  }

  /**
   * Generate plain text version for meal plan email
   */
  generateMealPlanEmailText(data: MealPlanEmailData): string {
    const { clientName, ptName, week, description, dailyMeals } = data;

    const dayOfWeekMap: Record<string, string> = {
      monday: 'Thứ 2',
      tuesday: 'Thứ 3',
      wednesday: 'Thứ 4',
      thursday: 'Thứ 5',
      friday: 'Thứ 6',
      saturday: 'Thứ 7',
      sunday: 'Chủ nhật',
    };

    const mealTypeMap: Record<string, string> = {
      breakfast: 'Bữa sáng',
      snack: 'Bữa phụ',
      lunch: 'Bữa trưa',
      pre_workout: 'Trước tập',
      post_workout: 'Sau tập',
      dinner: 'Bữa tối',
    };

    let text = `THỰC ĐƠN TUẦN ${week}\n\n`;
    text += `Chào ${clientName},\n\n`;
    text += `Dưới đây là thực đơn dinh dưỡng của bạn cho tuần ${week} do ${ptName} thiết kế.\n`;
    if (description) {
      text += `${description}\n\n`;
    }

    dailyMeals.forEach((day) => {
      const dayName = dayOfWeekMap[day.dayOfWeek] || day.dayOfWeek;
      text += `\n${dayName}\n`;
      text += `${'='.repeat(50)}\n`;

      day.meals
        .sort((a, b) => {
          if (a.time && b.time) {
            return a.time.localeCompare(b.time);
          }
          const order = ['breakfast', 'snack', 'lunch', 'pre_workout', 'post_workout', 'dinner'];
          return order.indexOf(a.mealType) - order.indexOf(b.mealType);
        })
        .forEach((meal) => {
          const mealTypeLabel = mealTypeMap[meal.mealType] || meal.mealType;
          text += `\n${mealTypeLabel}`;
          if (meal.time) text += ` - ${meal.time}`;
          text += `\n`;
          text += `  ${meal.name}\n`;
          if (meal.serving) text += `  Khẩu phần: ${meal.serving}\n`;
          if (meal.calories) text += `  Calories: ${meal.calories} kcal\n`;
          if (meal.protein) text += `  Protein: ${meal.protein}g\n`;
          if (meal.carbs) text += `  Carbs: ${meal.carbs}g\n`;
          if (meal.fat) text += `  Fat: ${meal.fat}g\n`;
          if (meal.sodium) text += `  Sodium: ${meal.sodium}mg\n`;
          if (meal.note) text += `  Ghi chú: ${meal.note}\n`;
        });
    });

    text += '\nLưu ý:\n';
    text += '- Hãy tuân thủ đúng thực đơn để đạt kết quả tốt nhất\n';
    text += '- Ăn đúng giờ và đúng khẩu phần\n';
    text += '- Uống đủ nước (2-3 lít/ngày)\n';
    text += '- Kết hợp với lịch tập để có kết quả tối ưu\n';
    text += '- Nếu có thắc mắc, vui lòng liên hệ với PT của bạn\n';

    return text;
  }
}

