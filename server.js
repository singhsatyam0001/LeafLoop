// LeafLoop backend: Express + JSON-file storage. Run: npm install && npm start
const express=require('express'),fs=require('fs'),path=require('path'),bcrypt=require('bcryptjs');
const app=express(),DB=path.join(__dirname,'db.json');
const load=()=>fs.existsSync(DB)?JSON.parse(fs.readFileSync(DB)):{users:[],orders:[],reviews:[],newsletter:[]};
const save=d=>fs.writeFileSync(DB,JSON.stringify(d,null,2));
app.use(express.json());
// Put index.html inside ./public (copy it there). Products are served from the same data as the frontend.
app.use(express.static(path.join(__dirname,'public')));
const products=require('./products.json');
app.get('/api/products',(req,res)=>res.json(products));
app.post('/api/auth',(req,res)=>{const{name,email,password}=req.body;
 if(!email||!password)return res.status(400).json({error:'Missing fields'});
 const d=load();let u=d.users.find(x=>x.email===email);
 if(!u){u={name,email,hash:bcrypt.hashSync(password,8)};d.users.push(u);save(d)}
 else if(!bcrypt.compareSync(password,u.hash))return res.status(401).json({error:'Wrong password'});
 res.json({name:u.name,email:u.email})});
app.post('/api/orders',(req,res)=>{const d=load(),id='L'+(1000+d.orders.length+1);
 d.orders.push({id,...req.body});save(d);res.json({id})});
app.post('/api/reviews',(req,res)=>{const d=load();d.reviews.push(req.body);save(d);res.json({ok:true})});
app.post('/api/newsletter',(req,res)=>{const d=load();d.newsletter.push(req.body.email);save(d);res.json({ok:true})});
app.get('/api/orders',(req,res)=>res.json(load().orders));
app.listen(3000,()=>console.log('LeafLoop running on http://localhost:3000'));
