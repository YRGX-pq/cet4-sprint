const http=require('http'),fs=require('fs'),path=require('path');
const root=__dirname;
const questions=[
 {id:1,module:'听力',type:'短对话',stem:'The woman suggests that the man should _____ before the interview.',options:['A. prepare a presentation','B. review the company website','C. call the manager','D. change his schedule'],answer:'B',explanation:'抓住关键词 know more about the company，答案为 review the company website。',tags:['interview','suggestion']},
 {id:2,module:'阅读',type:'主旨题',stem:'What is the passage mainly about?',options:['A. The cost of education','B. The benefits of daily reading','C. A new library rule','D. Online shopping'],answer:'B',explanation:'首段提出主题，末段再次强调 daily reading 的长期收益。',tags:['main idea','reading']},
 {id:3,module:'词汇',type:'词义辨析',stem:'The university will _____ more funds to student research.',options:['A. allocate','B. hesitate','C. relieve','D. postpone'],answer:'A',explanation:'allocate 表示“分配、拨出”。',tags:['allocate','高频词']}
];
const vocab=[
 {word:'allocate',phonetic:'/ˈæləkeɪt/',meaning:'分配；拨出',example:'We need to allocate more time to reading.',group:'阅读高频词'},
 {word:'reduce stress',phonetic:'',meaning:'减轻压力',example:'Exercise can reduce stress.',group:'听力高频词组'},
 {word:'contribute to',phonetic:'',meaning:'促成；有助于',example:'Reading contributes to language learning.',group:'作文高频词组'},
 {word:'sustainable',phonetic:'/səˈsteɪnəbl/',meaning:'可持续的',example:'We need sustainable development.',group:'翻译高频词'}
];
function send(res,status,type,data){res.writeHead(status,{'Content-Type':type+'; charset=utf-8','Access-Control-Allow-Origin':'*'});res.end(type==='application/json'?JSON.stringify(data):data)}
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');if(u.pathname==='/api/questions')return send(res,200,'application/json',questions);if(u.pathname==='/api/vocab')return send(res,200,'application/json',vocab);let file=u.pathname==='/'?'/index.html':u.pathname;let p=path.join(root,file);if(!p.startsWith(root)||!fs.existsSync(p))return send(res,404,'text/plain','Not found');let ext=path.extname(p);let type=ext==='.html'?'text/html':ext==='.css'?'text/css':'application/javascript';send(res,200,type,fs.readFileSync(p));});
const PORT = process.env.PORT || 8080;
server.listen(PORT, '0.0.0.0', () => console.log(`CET-4 server running on port ${PORT}`));
