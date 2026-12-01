require('dotenv').config()
const express = require('express') // https://expressjs.com/
const morgan = require('morgan') // https://github.com/expressjs/morgan
const Person = require('./models/person')

const app = express()


morgan.token('post', function (req, res) { // Do NOT log sensitive data in practice
  return JSON.stringify(req.body)
})

// custom errorhandler middleware
const errorHandler = (error, request, response, next) => {
  console.error(error.message)
  
  if (error.name === 'CastError') {
	return response.status(400).send({ error: 'malformatted id' })  
  } else if (error.name === 'ValidationError') {
	return response.status(400).json({ error: error.message })
  }
  
  next(error)
}

// serve frontend
app.use(express.static('dist'))
// requestlogger
app.use(morgan(':method :url :status :res[content-length] - :response-time ms :post'))

app.get('/api/persons', (request, response) => {
  // returns an array of all persons
  Person.find({}).then(result => {
	response.json(result)
  })
})

app.get('/api/persons/:id', (request, response, next) => {
  Person.findById(request.params.id)
    .then(person => {
	  if (person) { // not null
	    return response.json(person) 
	  } else {
	    return response.status(404).end()
	  }
    })
	.catch(error => next(error))
})

app.get('/info', (request, response) => {
  Person.find({}).then(result => {
    const d = new Date()
    response.send(`<p>Phonebook has info for ${result.length} people</p>
      <p>${d}</p>
    `)
  })
})

app.delete('/api/persons/:id', (request, response, next) => {
  Person.findByIdAndDelete(request.params.id)
    .then(result => {
	  return response.json(result)
	})
	.catch(error => next(error))
})

// JSON > JavaScript object for incoming JSON data
app.use(express.json())

app.post('/api/persons', (request, response, next) => {
  const body = request.body
  
  if (!body.name || !body.number) {
	return response.status(400).send({error: 'missing name / number'})  
  }
  
  // case-insensitive search
  Person.findOne({ name: { $regex: `^${body.name}$`, $options: 'i' } })
    .then(result => {
	  if (result) { // not null
        if (result.name.toLowerCase() === body.name.toLowerCase()) {
	      return response.status(400).send({error: 'name must be unique'})
	    }
	  }
	  // start saving after promise
      const person = new Person({
	    name: body.name,
	    number: body.number,
      })
  
      person.save()
	    .then(savedPerson => {
	      response.json(savedPerson)
        })
		.catch(error => next(error))
    })  
})

app.put('/api/persons/:id', (request, response, next) => {
  const { name, number } = request.body
  
  if (!name || !number) {
	return response.status(400).send({error: 'missing name / number'})  
  }
  
  Person.findById(request.params.id)
    .then(person => {
	  if (!person) { // null
		return response.status(404).end()
	  }
	  
	  person.name = name
	  person.number = number
	  
	  person.save()
	    .then(savedPerson => {
	      response.json(savedPerson)
        })
		.catch(error => next(error))  
	}) 
})

// last loaded middleware before default error handler
app.use(errorHandler)

// env configured in Render
const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)	
})