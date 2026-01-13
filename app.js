const express = require("express");
const multer = require("multer");
const pdfParse = require("pdf-parse");
const fs = require("fs");

const app = express();
app.set("view engine", "ejs");

// Middleware
app.use(express.urlencoded({ extended: true }));

// Multer setup for file uploads
const upload = multer({ dest: "uploads/" });

// Large predefined skill list
const skillList = [
  // Programming Languages
  "Java", "Python", "C", "C++", "JavaScript", "TypeScript", "Ruby", "Go", "PHP", "R", "Swift", "Kotlin",

  // Web / Frontend
  "HTML", "CSS", "Bootstrap", "Tailwind", "React", "Angular", "Vue.js", "Sass", "jQuery",

  // Backend / Databases
  "Node.js", "Express", "MongoDB", "MySQL", "PostgreSQL", "Firebase", "DynamoDB", "Redis", "GraphQL",

  // DevOps / Cloud
  "AWS", "Azure", "GCP", "Heroku", "Docker", "Kubernetes", "Terraform", "CI/CD", "Jenkins", "Git",

  // Data / ML / AI
  "TensorFlow", "PyTorch", "Scikit-learn", "Pandas", "NumPy", "Matplotlib", "Seaborn", "Keras", "NLP", "OpenCV",

  // Tools / Others
  "RESTful API", "SOAP", "Linux", "Command Line", "Agile", "Scrum", "Jira", "Confluence", "Postman", "Figma",

  // Soft skills (optional)
  "Communication", "Teamwork", "Problem Solving", "Leadership", "Time Management"
];

// Home page
app.get("/", (req, res) => {
  res.render("index");
});

// Upload & Parse Resume + Compare with JD
app.post("/upload", upload.single("resume"), async (req, res) => {
  try {
    // Read resume PDF
    const dataBuffer = fs.readFileSync(req.file.path);
    const parsed = await pdfParse(dataBuffer);
    const resumeText = parsed.text.toLowerCase();

    // Get JD from form
    const jobDesc = req.body.jobDesc.toLowerCase();

    // Compare resume with JD using the predefined skill list
    const matched = skillList.filter(skill =>
      jobDesc.includes(skill.toLowerCase()) && resumeText.includes(skill.toLowerCase())
    );

    const missing = skillList.filter(skill =>
      jobDesc.includes(skill.toLowerCase()) && !resumeText.includes(skill.toLowerCase())
    );

    // ATS score
    const score = (matched.length + missing.length) > 0 ?
      Math.round((matched.length / (matched.length + missing.length)) * 100) : 0;

    // Render results
    res.render("result", {
      resume: { rawText: parsed.text },
      jd: req.body.jobDesc,
      matched,
      missing,
      score
    });

  } catch (err) {
    console.error(err);
    res.send("Error processing resume. Make sure you uploaded a valid PDF.");
  }
});
// Show form to fill resume details
app.get("/create-resume", (req, res) => {
  res.render("resumeForm");
});

// Generate professional resume
app.post("/generate-resume", (req, res) => {
  const { name, email, phone, linkedin, github, skills, education, experience, projects } = req.body;
  res.render("resumeTemplate", { name, email, phone, linkedin, github, skills, education, experience, projects });
});


// Start server
app.listen(3000, () => {
  console.log("✅ Server running on http://localhost:3000");
});
