const express = require('express');
const mongoose = require('mongoose');
const Blog = require('../model/blog');
const fs = require('fs');
const path = require('path');
const mime = require('mime-types');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();


/**
 * @swagger
 *    components:
 *        schemas:
 *            Blog:
 *                type: object
 *                properties:
 *                    title: 
 *                        type: string
 *                    snippet:
 *                        type: string
 *                    content:
 *                        type: string
 *                    image:
 *                        type: string
 *                        format: binary
 */

/**
 * @swagger
 * /blogs/all-posts:
 *  get:
 *    summary: This Api gets all the blog post from the database
 *    description: Queries the database and returns all the blog post 
 *                 from newest to oldest.
 *    responses:
 *        200:
 *            description: The method executed successfully with the expected output.
 *            content:
 *                application/json:
 *                    schema:
 *                        type: array
 *                        items:
 *                            $ref: "#components/schemas/Blog"
 */

router.get("/all-posts", async (req, res) => {
  try {
    const rawBlogs = await Blog.find().sort({ createdAt: -1 });
    const blog = rawBlogs.map(b => ({
        _id: b._id,
        title: b.title,
        snippet: b.snippet,
        content: b.content,
    }));
    res.status(200).json(blog);
  }
  catch (err) {
    res.status(500).json({ message: err.message })
  }
});

/**
 * @swagger
 * /blogs/{id}:
 *    get:
 *        summary: This Api gets a single blog from the database
 *        description: This endpoint retrieves a single Blog from the database by its unique ID. It returns all relevant information
 *                     about the blog, including its title, snippet, content, and any additional metadata stored in the database
 *        parameters:
 *            - in: path
 *              name: id
 *              required: true
 *              description: Numeric ID required
 *              schema:
 *                  type: string
 *        responses:
 *              200:
 *                description: The method executed successfully with the expected output.
 *                content:
 *                    application/json:
 *                        schema:
 *                            type: array
 *                            items:
 *                                $ref: "#components/schemas/Blog"
 */
router.get("/:id", async (req, res) => {
  try {
    const rawblog = await Blog.findById(req.params.id);
    if (!rawblog) return res.status(404).json({ message: "blog not found" });
    const blog = {
        _id: rawblog._id,
        title: rawblog.title,
        snippet: rawblog.snippet,
        content: rawblog.content,
    };
    res.status(200).json(blog);
  }
  catch (err) {
    res.status(500).json({ message: err.message })
  }
});


/**
 * @swagger
 * /blogs/create-blog:
 *    post:
 *        summary: This Api creates a blog and saves to the database.
 *        description: This endpoint receives a post details and save to the database. It redirects to the "/all-blogs" urls
 *                     after the post is succesfully created.
 *        requestBody:
 *            required: true
 *            content:
 *                multipart/form-data:
 *                    schema:
 *                        $ref: "#components/schemas/Blog"
 *        responses:
 *              201:
 *                description: Blog post succesfully created.
 *              500:
 *                description: Title already exist
 */
router.post("/create-blog", upload.single('image'), async (req, res) => {
  const { title, snippet, content } = req.body;
  const image = {
      data: fs.readFileSync(path.join(__dirname + '/../uploads/' + req.file.filename)),
      contentType: mime.lookup(req.file.filename)
    }
  try {
    const blog = new Blog({title, snippet, content, image});
    console.log(blog);
    await blog.save();
    res.status(201).json({
      message: "Blog created successfully"
});
;
  }
  catch (err) {
    res.status(500).json({ message: err.message })  
  }
})

module.exports = router;
