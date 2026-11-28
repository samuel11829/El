import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const app=express(); app.use(cors()); app.use(express.json({limit:'2mb'}));
const dataDir=path.join(__dirname,'data'), trxDir=path.join(dataDir,'trx');
fs.mkdirSync(trxDir,{recursive:true});
const dbFile=path.join(dataDir,'db.json');
const seed={
 settings:{name:'Brewlab Coffee House',address:'Jl. Senja No. 27, Jakarta',phone:'0812-0000-0000',tax:10,discount:0,tables:12,lowStock:8,receiptFooter:'Terima kasih sudah jadi bagian dari cerita kami ☕'},
 products:[
 {id:1,code:'ESP01',name:'Espresso',category:'Coffee',price:22000,stock:45,emoji:'☕',description:'Short, bold, beautifully balanced.',active:true},
 {id:2,code:'LAT01',name:'Caffe Latte',category:'Coffee',price:28000,stock:32,emoji:'🥛',description:'Espresso dengan steamed milk yang lembut.',active:true},
 {id:3,code:'CAP01',name:'Cappuccino',category:'Coffee',price:27000,stock:24,emoji:'☁️',description:'Rich espresso, milk, dan foam.',active:true},
 {id:4,code:'AME01',name:'Americano',category:'Coffee',price:24000,stock:38,emoji:'🖤',description:'Clean, smooth, no distractions.',active:true},
 {id:5,code:'MAT01',name:'Matcha Cloud',category:'Non-Coffee',price:30000,stock:18,emoji:'🍵',description:'Ceremonial-style matcha with creamy milk.',active:true},
 {id:6,code:'CHO01',name:'Chocolate Velvet',category:'Non-Coffee',price:29000,stock:20,emoji:'🍫',description:'Dark chocolate, silky and comforting.',active:true},
 {id:7,code:'CRS01',name:'Butter Croissant',category:'Pastry',price:19000,stock:16,emoji:'🥐',description:'Flaky layers, baked fresh every morning.',active:true},
 {id:8,code:'BRW01',name:'Brownie Bites',category:'Pastry',price:22000,stock:7,emoji:'🍪',description:'Fudgy chocolate brownie squares.',active:true},
 {id:9,code:'ICE01',name:'Iced Vanilla Latte',category:'Coffee',price:32000,stock:26,emoji:'🧋',description:'Espresso, vanilla, and chilled milk.',active:true}
 ],
 promos:[{id:1,name:'Happy Hour',minSpend:75000,type:'percent',value:10,active:true},{id:2,name:'Coffee Date',minSpend:120000,type:'amount',value:15000,active:true}],
 bookings:[],transactions:[],
 employees:[{id:1,name:'Administrator Utama',username:'admin',password:'admin123',role:'Admin',phone:'081200000001'},{id:2,name:'Rina Kasir',username:'kasir',password:'kasir123',role:'Kasir',phone:'081200000002'},{id:3,name:'Budi Barista',username:'budi',password:'budi123',role:'Kasir',phone:'081200000003'}]
};
function load(){try{return JSON.parse(fs.readFileSync(dbFile,'utf8'))}catch{fs.writeFileSync(dbFile,JSON.stringify(seed,null,2));return structuredClone(seed)}}
let db=load();
function save(){fs.writeFileSync(dbFile,JSON.stringify(db,null,2))}
const rupiah=n=>Math.round(n||0);
app.get('/api/data',(req,res)=>res.json(db));
app.post('/api/login',(req,res)=>{const {username,password}=req.body;const user=db.employees.find(x=>x.username===username&&x.password===password);if(!user)return res.status(401).json({error:'Username atau password tidak cocok'});res.json({id:user.id,name:user.name,role:user.role,username:user.username})});
app.post('/api/products',(req,res)=>{const p=req.body;if(p.id){db.products=db.products.map(x=>x.id===p.id?{...x,...p}:x)}else{p.id=Math.max(0,...db.products.map(x=>x.id))+1;db.products.push(p)}save();res.json(p)});
app.delete('/api/products/:id',(req,res)=>{db.products=db.products.filter(x=>x.id!==+req.params.id);save();res.json({ok:true})});
app.post('/api/promos',(req,res)=>{const p=req.body;if(p.id)db.promos=db.promos.map(x=>x.id===p.id?{...x,...p}:x);else{p.id=Math.max(0,...db.promos.map(x=>x.id))+1;db.promos.push(p)}save();res.json(p)});
app.post('/api/bookings',(req,res)=>{const b={...req.body,id:Math.max(0,...db.bookings.map(x=>x.id))+1,code:'BKG-'+String(Math.max(0,...db.bookings.map(x=>x.id))+1).padStart(3,'0'),status:'Menunggu'};const conflict=db.bookings.some(x=>x.date===b.date&&x.table===b.table&&['Menunggu','Check-in'].includes(x.status)&&Math.abs((+x.time.slice(0,2)*60 + +x.time.slice(3))- (+b.time.slice(0,2)*60 + +b.time.slice(3)))<120);if(conflict)return res.status(409).json({error:'Meja sudah dibooking pada rentang waktu tersebut.'});db.bookings.push(b);save();res.json(b)});
app.patch('/api/bookings/:id',(req,res)=>{db.bookings=db.bookings.map(x=>x.id===+req.params.id?{...x,...req.body}:x);save();res.json({ok:true})});
app.patch('/api/settings',(req,res)=>{db.settings={...db.settings,...req.body};save();res.json(db.settings)});
app.post('/api/employees',(req,res)=>{const e=req.body;if(e.id)db.employees=db.employees.map(x=>x.id===e.id?{...x,...e}:x);else{e.id=Math.max(0,...db.employees.map(x=>x.id))+1;db.employees.push(e)}save();res.json(e)});
app.delete('/api/employees/:id',(req,res)=>{db.employees=db.employees.filter(x=>x.id!==+req.params.id);save();res.json({ok:true})});
app.post('/api/transactions',(req,res)=>{
 const t=req.body, id=Math.max(0,...db.transactions.map(x=>x.id))+1;
 for(const item of t.items){const p=db.products.find(x=>x.id===item.productId);if(!p||p.stock<item.qty)return res.status(400).json({error:`Stok ${item.name} tidak mencukupi.`})}
 t.id=id;t.code='TRX-'+String(id).padStart(4,'0');t.createdAt=new Date().toISOString();
 for(const item of t.items){const p=db.products.find(x=>x.id===item.productId);p.stock-=item.qty}
 db.transactions.unshift(t);save();
 const file=path.join(trxDir,`${t.code}.json`);fs.writeFileSync(file,JSON.stringify(t,null,2));
 res.json(t)
});
app.get('/api/transactions/:id/receipt',(req,res)=>{const t=db.transactions.find(x=>x.id===+req.params.id);if(!t)return res.status(404).json({error:'Tidak ditemukan'});res.json(t)});
app.get('/api/health',(req,res)=>res.json({ok:true}));
app.listen(3001,()=>console.log('Brewlab API running at http://localhost:3001'));
