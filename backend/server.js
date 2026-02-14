const express = require('express');
const cors=require('cors');
const dotenv=require('dotenv');
const http=require('http');
const {Server}=require('socket.io')
//const { getMessages, createMessages, deleteAllMessages, addMessage } = require('./controllers/messageControllers');
const { addMessage } = require("./controllers/messageControllers"); // ⭐ NEW

//dotenv in our server.js
dotenv.config();

const app = express();
const server = http.createServer(app);
const io= new Server(server,{
    cors:{
        origin:"*",
        method:["GET","POST"]
    }
})

const PORT = process.env.PORT || 5000;

// middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use(express.static('public'));


//routes in server file
//app.use("/api/messages",require("./routes/messageRoute"));
const messageRoute = require('./routes/messageRoute');
//console.log("messageRoute =", messageRoute);
app.use('/api/messages', messageRoute);

//root route
app.get('/',(req,res)=>{
    res.send({
        message: "Chat",
        version:'1.0.0',
        endpoints:{
            getMessages: 'GET /api/messages',
            createMessage: 'POST /api/messages',
            deleteAllMessages: 'DELETE /api/messages',
            testClient: 'GET /index.html'
        }
    });

})

//Socket connection in Backend
io.on('connection',(socket)=>{
    console.log("User socket id is  :",socket.id);

      // Send welcome message to connected user
  socket.emit("message", {
    user: "System",
    text: "Welcome to the chat!",
    timestamp: new Date().toISOString(),
  });

  // Notify others that new user joined
  socket.broadcast.emit("message", {
    user: "System",
    text: "A new user has joined the chat",
    timestamp: new Date().toISOString(),
  });

  // Listen for sendMessage event
  socket.on("sendMessage", (data) => {
    console.log("📩 Message received:", data);

    // Add message to database
    const newMessage = addMessage(data);

    // Broadcast message to all connected clients
    io.emit("receiveMessage", newMessage);
  });

  // Listen for typing event
  socket.on("typing", (data) => {
    socket.broadcast.emit("userTyping", data);
  });

  // Handle disconnection
  socket.on("disconnect", () => {
    console.log("❌ User disconnected:", socket.id);

    // Notify others that user left
    io.emit("message", {
      user: "System",
      text: "A user has left the chat",
      timestamp: new Date().toISOString(),
    });
  });
});


// error handling
app.use((req,res)=>{
    res.status(404).json({
        success:false,
        message: 'Route not found'
    })
})
 
app.use((err,req,res,next)=>{
    console.log(err.stack);
    res.status(500).json({
        success: false,
        message: 'Something went wrong',
        error:err.message
    })
})

server.listen(PORT,()=>{
    console.log(`Server is running at port number:${PORT}`);
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`🔌 Socket.io enabled`); // ⭐ NEW
    console.log(`Environment: ${process.env.NODE_ENV}`);

})

