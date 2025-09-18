const express=require('express');

const app=express();
require('dotenv').config({path:'conf.env'});
app.use(express.static('public'));
const {createProxyMiddleware} = require('http-proxy-middleware');

const apiProxyTarget = process.env.API_PROXY_TARGET
console.log(`API_PROXY_TARGET: ${apiProxyTarget}`);
if(apiProxyTarget){
    app.use('/graphql', createProxyMiddleware({ target: apiProxyTarget }));
}

const port=process.env.UI_PORT;
app.listen(port,function(){
    console.log(`App Started on port ${port}`);
});
