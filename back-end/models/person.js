const mongoose = require('mongoose')

// authenticate with MongoDB Atlas
const url = process.env.MONGODB_URI

mongoose.set('strictQuery',false)

mongoose.connect(url, { family: 4 })
  .then(result => {
	console.log('connected to MongoDB')
  })
  .catch(error => {
	console.log('error connecting to MongoDB:', error.message)  
  })

// create schema
const personSchema = new mongoose.Schema({
  name: { 
    type: String,
	minLength: [3, 'must at least be 3 characters in length!'],
	required: true
  },
  number: {
	type: String,
	minLength: [8, 'must have at least a length of 8!'],
	required: true,
	validate: {
	  validator: function(v) { // refer to regular expressions
		return /^\d{2,3}-\d+$/.test(v) // returns true if match, else false
	  }, // props generated on validation error
	  message: props => `${props.value} is not a valid phone number!`
    }
  }
})

// format returned objects on fetch
personSchema.set('toJSON', {
  transform: (document, returnedObject) => {
	returnedObject.id = returnedObject._id.toString()
	delete returnedObject._id
	delete returnedObject.__v
  }
})

// the name of the collection will automatically become the plural of 'Person'
module.exports = mongoose.model('Person', personSchema)
