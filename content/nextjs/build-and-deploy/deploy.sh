# deploy.sh, on your own computer with Node.js
npm ci
npx next build

cp -r public .next/standalone/
cp -r .next/static .next/standalone/.next/

cd .next/standalone
PORT=3000 HOSTNAME=0.0.0.0 node server.js
