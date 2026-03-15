root@phanpeak-tiks:~# history 
    1  sudo apt update
    2  sudo apt upgrade -y
    3  sudo apt install -y nodejs
    4  node --version  # Should be v20.x.x
    5  npm --version
    6  apt install npm
    7  curl -fsSL https://get.docker.com | sudo sh
    8  cd phanpeak/
    9  cd ..
   10  cd phanpeak/
   11  docker
   12  lear
   13  clear
   14  sudo apt update
   15  sudo apt install -y nginx
   16  sudo nano /etc/nginx/sites-available/myapp
   17  sudo ln -s /etc/nginx/sites-available/myapp /etc/nginx/sites-enabled/
   18  sudo nginx -t
   19  sudo systemctl restart nginx
   20  sudo apt install -y certbot python3-certbot-nginx
   21  sudo certbot --nginx -d phanpeak-api.vr2.site -d phanpeak-api.vr2.site
   22  sudo nano /etc/nginx/sites-available/myapp
   23  sudo ln -s /etc/nginx/sites-available/myapp /etc/nginx/sites-enabled/
   24  sudo nginx -t
   25  sudo systemctl restart nginx
   26  sudo apt install -y certbot python3-certbot-nginx
   27  sudo certbot --nginx -d phanpeak-api.vr2.space -d www.phanpeak-api.vr2.space
   28  clear
   29  sudo nano /etc/nginx/sites-available/fe
   30  sudo nano /etc/nginx/sites-available/myapp
   31  sudo ln -s /etc/nginx/sites-available/myapp  /etc/nginx/sites-enabled/
   32  sudo ln -s /etc/nginx/sites-available/myapp /etc/nginx/sites-enabled/
   33  sudo nano /etc/nginx/sites-available/myapp
   34  clear
   35  sudo ln -s /etc/nginx/sites-available/app /etc/nginx/sites-enabled/
   36  sudo nginx -t
   37  sudo systemctl restart nginx
   38  sudo nano /etc/nginx/sites-available/app
   39  sudo ln -s /etc/nginx/sites-available/myapp /etc/nginx/sites-enabled/
   40  sudo nginx -t
   41  sudo systemctl restart nginx
   42  sudo nano /etc/nginx/sites-available/api
   43  sudo ln -s /etc/nginx/sites-available/api /etc/nginx/sites-enabled/
   44  sudo nginx -t
   45  sudo systemctl restart nginx
   46  sudo rm /etc/nginx/sites-enabled/app
   47  sudo ln -s /etc/nginx/sites-available/api /etc/nginx/sites-enabled/
   48  ls -l /etc/nginx/sites-available/
   49  sudo systemctl restart nginx
   50  sudo apt install -y certbot python3-certbot-nginx
   51  sudo certbot --nginx -d phanpeak-api.vr2.space
   52  clear
   53  nohup npm run start:dev
   54  tail -f nohup.out
   55  clear
   56  ps aux | grep nohup
   57  kill 23978
   58  ps aux | grep nohup
   59  kill 24000
   60  clear
   61  nano .env
   62  npm run start:dev
   63  npm i
   64  npm run start:dev
   65  node -version
   66  node --version
   67  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
   68  source ~/.bashrc
   69  nvm install 24.10.0
   70  nvm use 24.10.0
   71  nvm alias default 24.10.0
   72  node --version
   73  npm i
   74  npm run start:dev
   75  nohup npm run start:dev > backend.log 2>&1 &
   76  tail -f backend.log
   77  cd ..
   78  sudo nano /etc/nginx/sites-available/fe
   79  sudo ln -s /etc/nginx/sites-available/fe /etc/nginx/sites-enabled/
   80  sudo nginx -t
   81  sudo systemctl restart nginx
   82  sudo nano /etc/nginx/sites-available/fe
   83  sudo ln -s /etc/nginx/sites-available/fe /etc/nginx/sites-enabled/
   84  sudo nginx -t
   85  sudo systemctl restart nginx
   86  clear
   87  sudo apt install -y certbot python3-certbot-nginx
   88  sudo certbot --nginx -d your-domain.com -d www.phanpeak.vr2.space
   89  sudo apt install -y certbot python3-certbot-nginx
   90  sudo certbot --nginx -d phanpeak.vr2.space -d www.phanpeak.vr2.space
   91  sudo apt install -y certbot python3-certbot-nginx
   92  sudo certbot --nginx -d phanpeak.vr2.space -d www.phanpeak.vr2.space
   93  clear
   94  nginx -T
   95  sudo nginx -T | grep server_name
   96  sudo systemctl stop nginx
   97  sudo rm -f /etc/nginx/sites-enabled/*
   98  sudo rm -f /etc/nginx/sites-available/*
   99  sudo nano /etc/nginx/nginx.conf
  100  sudo nginx -t
  101  sudo systemctl start nginx
  102  sudo systemctl status nginx
  103  sudo certbot certificates
  104  sudo certbot delete
  105  ps aux | grep nohup
  106  kill 28084
  107  ps aux | grep nohup
  108  tail -f phanpeak/backend.log
  109  clear
  110  sudo nano /etc/nginx/sites-available/fe
  111  sudo nano /etc/nginx/sites-available/api
  112  sudo ln -s /etc/nginx/sites-available/fe /etc/nginx/sites-enabled/
  113  sudo ln -s /etc/nginx/sites-available/api /etc/nginx/sites-enabled/
  114  sudo nginx -t
  115  sudo systemctl restart nginx
  116  sudo certbot --nginx -d phanpeak.vr2.space
  117  sudo certbot --nginx -d phanpeak-api.vr2.space
  118  sudo certbot --nginx -d phanpeak.vr2.space
  119  cd phanpeak
  120  nohup npm run start:dev > backend.log 2>&1 &
  121  cd ..
  122  cd phanpeak-fe/
  123  npm i
  124  nohup npm run dev > fe.log 2>&1 &
  125  cd ..
  126  ps aux | grep nohup
  127  cd phanpeak
  128  tail -f backend.log
  129  ps  grep nohup
  130  pkill -f nohup
  131  ps aux | grep nohup
  132  clear
  133  rm backend.log
  134  nohup npm run start:dev > backend.log 2>&1
  135  nohup
  136  nohup npm run start:dev > backend.log 2>&1
  137  clear
  138  docker ps
  139  cd phanpeak-fe/
  140  nohup npm run dev >fe.log 2>&1 &
  141  cd ..
  142  cd phanpeak
  143  nohup npm run start:dev >backend.log 2>&1 &
  144  tail -f backend.log
  145  cd ..
  146  cd phanpeak-fe/
  147  tail -f fe.log
  148  cd ..
  149  sudo nano /etc/nginx/sites-available/fe
  150  lsof -i :5173
  151  kill 30103
  152  rm phanpeak-fe/
  153  rm phanpeak-fe
  154  cd ..
  155  cd root/
  156  cd phanpeak-fe/
  157  npm i
  158  npm run dev
  159  clear
  160  sudo nano /etc/nginx/sites-available/fe
  161  sudo ln -s /etc/nginx/sites-available/fe /etc/nginx/sites-enabled/
  162  sudo systemctl restart nginx
  163  nohup npm run dev >fe.log 2>&1 &
  164  tail -f fe.log
  165  nano vite.config.js
  166  ps aux | grep nohup
  167  sudo lsof -i :8080
  168  kill 31887
  169  sudo lsof -i :8080
  170  nohup npm run dev >fe.log 2>&1 &
  171  cd ..
  172  cd phanpeak
  173  nano src/main.ts
  174  tail -f backend.log
  175  cd ..
  176  cd phanpeak
  177  sudo lsof -i :3000
  178  kill 34011
  179  nohup npm run start:dev > backend.log 2>&1
  180  cd phanpeak
  181  nohup npm run start:dev > backend.log 2>&1
  182  sudo lsof -i :3000
  183  nohup npm run start:dev > backend.log 2>&1
  184  cd phanpeak
  185  nohup npm run start:dev > backend.log 2>&1
  186  rm backend.log
  187  nohup npm run start:dev > backend.log 2>&1
  188  nohup
  189  npm run start:dev
  190  clear
  191  nohup npm run start:dev > backend.log 2>&1
  192  nohup npm run start:dev > backend.log 2>&1 &
  193  cd ..
  194  cd phanpeak-fe/
  195  sudo lsof -i :8080
  196  nano .env
  197  sudo lsof -i :8080
  198  nohup npm run dev >fe.log 2>&1 &
  199  cd ..
  200  cd phanpeak
  201  cd ..
  202  cd phanpeak-fe/
  203  nano .env
  204  sudo lsof -i :8080
  205  kill 36138
  206  nohup npm run dev >fe.log 2>&1 &
  207  cd ..
  208  cd phanpeak
  209  tail -f backend.log
  210  sudo lsof -i :8080
  211  sudo lsof -i :3000
  212  cd phanpeak
  213  tail -f backend.log
  214  cd ..
  215  cd phanpeak-fe/
  216  tail -f fe.log
  217  clear
  218  cd ..
  219  sudo ss -tuln
  220  cd phanpeak
  221  nohup npm start:dev >be.log 2>&1 &
  222  cd ..
  223  sudo ss -tuln
  224  nohup npm start:dev >be.log 2>&1 &
  225  tail -f be.log
  226  nohup npm run start:dev >be.log 2>&1 &
  227  tail -f be.log
  228  cd phanpeak
  229  nohup npm run start:dev >be.log 2>&1 &
  230  tail -f be.log
  231  cd ..
  232  cd phanpeak-fe/
  233  nohup npm run dev >fe.log 2>&1 &
  234  ls
  235  cd phanpeakp-fe
  236  cd phanpeak-fe
  237  tail -f fe.log
  238  tail -100f fe.log
  239  clear
  240  ls
  241  cd ..
  242  cd phanpeak
  243  ls
  244  tail -100f be.log
  245  clear
  246  lsof -i -P -n | grep LISTEN
  247  ls
  248  df -h
  249  htop
  250  ls
  251  cat /var/log/syslog
  252  ls
  253  history
  254  ls
  255  cat backend.log
  256  cd phanpeak
  257  ls
  258  ls -la be.log
  259  cat be.log
  260  free -h
  261  npm --version
  262  node --version
  263  ls
  264  docker ps
  265  ps
  266  ps -aux
  267  ls
  268  cat docker-compose.dev.yml
  269  cler
  270  clear
  271  history
  272  sudo systemctl restart nginx
  273  ps -aux | grep nginx
  274  nohup npm start:dev >be.log 2>&1 &
  275  cd ..
  276  cler
  277  clear
  278  cd phanpeak
  279  nohup npm start:dev >be.log 2>&1 &
  280  cd ..
  281  nohup npm start:dev >be.log 2>&1 &
  282  ps -aux | grep 3000
  283  ps -aux
  284  npm start:dev
  285  npm run  start:dev
  286  cd phanpeak
  287  nohup npm run start:dev >be.log 2>&1 &
  288  cd ..
  289  cd phanpeak-fe/
  290  clear
  291  history
  292  nohup npm run dev >fe.log 2>&1 &
  293  history
  294  ls
  295  cd ..
  296  ls
  297  rm -rf *.log
  298  ls
  299  ls -la
  300  cat .env
  301  ls
  302  cd phanpeak
  303  ls
  304  cat .env
  305  ls
  306  ls -la
  307  cd src/
  308  ls
  309  cd . ..
  310  ls
  311  df -h
  312  docker system df
  313  free -h
  314  htop
  315  ls
  316  cd phanpeak
  317  ls
  318  cat deploy.sh
  319  ls
  320  cat docker-compose.dev.yml
  321  ls
  322  cat nohup.out
  323  cat backend.log
  324  ls
  325  ps -aux
  326  ps aux | grep nohup
  327  ls
  328  cat be.log
  329  ls
  330  cd nginx/
  331  ks
  332  ls
  333  cd ssl/
  334  ls
  335  ls -la
  336  cd ..
  337  ls
  338  cd conf.d/
  339  ls -la
  340  cd ..
  341  ls
  342  cd ..
  343  ls
  344  ls -la
  345  cat .env
  346  ls
  347  ls -la
  348  cat nginx.conf.example
  349  ls
  350  cd ..
  351  ls
  352  cd phanpeak-fe/
  353  ls
  354  cat vite.config.js
  355  cat API-DASHBOARD-OVERVIEW-PROMPT.md
  356  ls
  357  history
  358  ls -l /etc/nginx/sites-available/
  359  cd  /etc/nginx/sites-available/
  360  ls
  361  cd ap
  362  cat api
  363  ls
  364  cat fe
  365  ps
  366  cd ~
  367  ls
  368  cd phanpeak
  369  ls
  370  npm run start:dev
  371  ls
  372  cat e.log
  373  cat be.log
  374  ls
  375  rm -rf be.log
  376  rm -rf backend.log
  377  ss -lntp | grep 3000
  378  npm run start:dev
  379  sudo journalctl
  380  dmesg -T | tail -50
  381  ls
  382  phanpeak
  383  ls
  384  cd phanpeak
  385  ls
  386  cd phanpeak
  387  ls
  388  cd ..
  389  ls
  390  pwd
  391  cd phanpeak
  392  pwd
  393  cd /usr/bin/npm
  394  cd /usr/bin/
  395  ls
  396  ls | grep npm
  397  ls -l /etc/nginx/sites-available/
  398  ls -l /etc/nginx/sites-available/api
  399  cat  /etc/nginx/sites-available/api
  400  ls
  401  cd phanpeak
  402  ls
  403  ls -l
  404  ls -l /etc/nginx/sites-available/
  405  lsa
  406  ls
  407  cd nginx/
  408  ls
  409  cd ..
  410  ls
  411  cat backup-db.sh
  412  ls
  413  cat .env
  414  ls
  415  npm run start:dev
  416  ls
  417  cd ..
  418  cd phanpeak-fe/
  419  ls
  420  NestApplication
  421  npm run dev
  422  ls
  423  cat .env
  424  cd ..
  425  ls
  426  cd phanpeak
  427  ls
  428  cat .env
  429  ls
  430  docker ps
  431  psql
  432  docker start c1ffd4e27fd5
  433  docker ps
  434  docker exec -it c1ffd4e27fd5 bash
  435  docker exec -it gym-postgres-dev bash
  436  pwd
  437  ls
  438  node --version
  439  lks
  440  ls
  441  cd phanpeak
  442  ls
  443  cat package.json
  444  ls
  445  cat  /etc/nginx/sites-available/api
  446  cat  /etc/nginx/sites-available/fe
  447  ls
  448  cat docker-compose.dev.yml
  449  cat .env
  450  cat docker-compose.dev.yml
  451  ls
  452  cat .env
  453  cat docker-compose.dev.yml
  454  cat .env
  455  ls
  456  cd phanpeak
  457  cd ../phanpeak-fe/
  458  ls
  459  cat .env
  460  cat firebase-debug.log
  461  \
  462  ls
  463  cat fe.log
  464  ls -la fe.log
  465  cd ..
  466  cd phanpeak
  467  ls
  468  cd nginx/
  469  ls
  470  cd /etc/nginx/sites-available/
  471  ls
  472  cat api
  473  cat be
  474  ls
  475  cat api
  476  ls
  477  cat fe
  478  cd  ~
  479  ls
  480  cd phanpeak
  481  ls
  482  cat .env
  483  ls
  484  cat fe
  485  cat  .env
  486  ls
  487  cd ../phanpeak-fe/
  488  cat .env
  489  cd
  490  cd ..
  491  ls
  492  cd ~
  493  ls
  494  mkdir gymcenter
  495  ls
  496  cd gymcenter/
  497  ls
  498  cd ..
  499  ls
  500  cd phanpeak-fe/
  501  ls
  502  cat .env
  503  cd ..
  504  ls
  505  cd phanpeak
  506  ls
  507  sudo docker ps
  508  ls
  509  cd ..
  510  ls
  511  cd gymcenter/
  512  ls
  513  sudo vim .env
  514  ls
  515  git clone git@github.com:BlackAll2225/PhanPeakGym.git -b containerized-application
  516  ssh-keygen -t rsa -b 4096
  517  cat ~/.ssh/id_rsa.pub
  518  git clone git@github.com:BlackAll2225/PhanPeakGym.git -b containerized-application
  519  git clone git@github.com:BlackAll2225/PhanPeakGym-FE.git  -b containerized-application
  520  ls
  521  rm -rf yes*
  522  ls
  523  cat .env
  524  ls
  525  cd PhanPeakGym
  526  ls
  527  cp docker-compose ../
  528  cp docker-compose.yml ../
  529  ls
  530  cd ..
  531  ls
  532  sudo docker up -d --build
  533  sudo docker conmpose up -d --build
  534  sudo docker-conmpose up -d --build
  535  docker compose
  536  ls
  537  docker compose up -d --build
  538  cd ..
  539  ls
  540  cd ..
  541  ls
  542  cd ~
  543  ls
  544  cd phanpeak
  545  ls
  546  sudo dcoker compose down
  547  dokcer compose down
  548  dokcer-compose down
  549  docker compose up down
  550  docker-composedown
  551  docker-compose down
  552  docker compose down
  553  ls
  554  docker compose down docker-compose.dev.yml
  555  docker compose -f docker-compose.dev.yml down
  556  cd ..
  557  ls
  558  cd gymcenter/
  559  ls
  560  docker compose up -d
  561  docker ps
  562  sudo docker compose dowwn
  563  docker compose down
  564  docker compose up -d
  565  docker ps
  566  docker compose up -d
  567  docker ps
  568  docker logs 8b271dfbc3c6
  569  docker ps
  570  ls
  571  cd PhanPeakGym
  572  ls
  573  cd Database/
  574  psql -h 127.0.0.1 -U admin -d gym_prod -p 5432
  575  ~sudo apt update
  576  sudo apt install postgresql-client -y
  577  docker ps
  578  psql -h 127.0.0.1 -U admin -d gym_prod -p 5432
  579  psql -h 127.0.0.1 -U admin -p 5432 -d gym_prod < schema.sql
  580  ks
  581  ls
  582  psql -h 127.0.0.1 -U admin -p 5432 -d gym_prod < schema.sql
  583  cd /etc/
  584  ls
  585  cd nginx/
  586  ls
  587  cd sites-enabled/
  588  ls
  589  cat api
  590  ls
  591  cat fe
  592  docker ps
  593  ls
  594  docker logs -f gym-frontend
  595  g
  596  cd /var/log/nginx/
  597  ls
  598  cat access.log
  599  ls
  600  cat error.log
  601  ls
  602  rm -rf *.gz
  603  df -h
  604  exit
  605  cd ..
  606  ls
  607  cd root/gymcenter/
  608  git branch
  609  cd PhanPeakGym
  610  git branch
  611  cd ..
  612  docker ps
  613  histor
  614  history
  615  cd gymcenter/
  616  docker compose build -d
  617  docker-compose build -d
  618  docker compose up -d --build
  619  cd gymcenter/
  620  docker compose up -d --build
  621  docker logs gym-backend
  622  docker compose up -d --build
  623  docker logs gym-backend
  624  curl -X 'POST'   'https://phanpeak-api.vr2.space/auth/login'   -H 'accept: application/json'   -H 'Content-Type: application/json'   -d '{
  625    "email": "anhpht1998@gmail.com",
  626    "password": "123456"
  627  }'
  628  docker compose up -d
  629  docker compose build frontend --no-cache
  630  docker build --build-arg VITE_API_BASE_URL=https://phanpeak.vr2.space -t gym-frontend
  631  cd PhanPeakGym-FE/
  632  git pull
  633  git branch
  634  git checkout main
  635  git pull
  636  git branch
  637  cd ..
  638  cd PhanPeakGym
  639  git branch
  640  git checkout main
  641  git pull
  642  cd ..
  643  docker compose up -d --build
  644  cd PhanPeakGym-FE/
  645  git branch
  646  git pull
  647  cat .env
  648  cd PhanPeakGym-FE/
  649  git pull
  650  cd gymcenter/PhanPeakGym-FE/
  651  git pull
  652  cd ..
  653  docker compose up -d --build
  654  docker logs gym-backend
  655  cd gymcenter/PhanPeakGym-FE
  656  git pull
  657  docker compose up -d --build
  658  history
  659  sudo nano /etc/nginx/sites-available/fe
  660  cat  /etc/nginx/sites-available/api
  661  cat  /etc/nginx/sites-available
  662  cd /etc/nginx/sites-available
  663  ls
  664  cat api
  665  cat fe
  666  cd ..
  667  cd /etc/nginx/sites-enabled/
  668  ls
  669  cat api
  670  cat fe
  671  cd ..
  672  cd sites-available/
  673  ls
  674  cat api
  675  cat fe
  676  nano fe
  677  df -h
  678  free -m
  679  ls
  680  history