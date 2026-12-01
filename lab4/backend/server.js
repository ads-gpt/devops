const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');
const app = express();
app.use(express.json());

const mongoUrl = process.env.MONGO_URL || 'mongodb://mongodb:27017';
const dbName = process.env.MONGO_DB || 'taskflow';
let tasks;

async function connect(){
  const client = new MongoClient(mongoUrl);
  for(let i=1;i<=20;i++){
    try{ await client.connect(); tasks=client.db(dbName).collection('tasks'); console.log('Connected to MongoDB'); return; }
    catch(e){ console.log(`MongoDB not ready (${i}/20)`); await new Promise(r=>setTimeout(r,2000)); }
  }
  throw new Error('Could not connect to MongoDB');
}

app.get('/health',(req,res)=>res.json({status:'ok',service:'backend'}));
app.get('/api/tasks',async(req,res)=>res.json(await tasks.find().sort({_id:-1}).toArray()));
app.post('/api/tasks',async(req,res)=>{const title=(req.body.title||'').trim();if(!title)return res.status(400).json({error:'Title is required'});const doc={title,completed:false,createdAt:new Date()};const result=await tasks.insertOne(doc);res.status(201).json({...doc,_id:result.insertedId});});
app.patch('/api/tasks/:id',async(req,res)=>{const id=new ObjectId(req.params.id);const result=await tasks.findOneAndUpdate({_id:id},{$set:{completed:Boolean(req.body.completed)}},{returnDocument:'after'});if(!result)return res.status(404).json({error:'Task not found'});res.json(result);});
app.delete('/api/tasks/:id',async(req,res)=>{await tasks.deleteOne({_id:new ObjectId(req.params.id)});res.json({deleted:true});});

const port=8000;connect().then(()=>app.listen(port,()=>console.log(`Backend running on port ${port}`))).catch(e=>{console.error(e);process.exit(1)});
