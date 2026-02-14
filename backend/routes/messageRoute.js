const express=require('express');
const router=express.Router();
const{
    getMessages,
    createMessages,
    deleteAllMessages
}=require('../controllers/messageControllers')

// Route to get messages 

router.get('/',getMessages);

// Routes to post the messages
router.post('/',createMessages);

//Delete the messages

router.delete('/',deleteAllMessages);


module.exports=router;