const mongoose = require('mongoose');
const axios = require('axios');
const connectDB = require('./config/db');
const User = require('./models/User');
require('dotenv').config();

const courses = [
  // Trending Courses (20 courses)
  {
    type: 'trending',
    title: 'Advanced UI Design',
    instructor: 'Teacher One',
    price: '$199.99',
    image: 'https://images.unsplash.com/photo-1542744173-05336fcc7ad4?w=400&h=300&fit=crop',
    description: 'Master advanced UI design techniques.',
    lessons: [
      { title: 'Advance Prototyping', lessons: 48, chapters: 25, duration: '2hr 45min' },
      { title: 'UI Design With Figma', lessons: 48, chapters: 25, duration: '2hr 45min' },
    ],
  },
  {
    type: 'trending',
    title: 'Motion Graphics Essentials',
    instructor: 'Teacher One',
    price: '$149.99',
    image: 'https://images.unsplash.com/photo-1516321310762-479d72a09b33?w=400&h=300&fit=crop',
    description: 'Learn the basics of motion graphics.',
    lessons: [
      { title: 'Motion Basics', lessons: 30, chapters: 15, duration: '1hr 30min' },
      { title: 'Animation Techniques', lessons: 35, chapters: 18, duration: '2hr 00min' },
    ],
  },
  {
    type: 'trending',
    title: 'UX Research Fundamentals',
    instructor: 'Teacher One',
    price: '$129.99',
    image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=300&fit=crop',
    description: 'Explore the fundamentals of UX research.',
    lessons: [
      { title: 'User Research Basics', lessons: 40, chapters: 20, duration: '2hr 15min' },
    ],
  },
  {
    type: 'trending',
    title: 'React Native Masterclass',
    instructor: 'Teacher One',
    price: '$179.99',
    image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=300&fit=crop',
    description: 'Become a React Native expert.',
    lessons: [
      { title: 'React Native Intro', lessons: 50, chapters: 28, duration: '3hr 00min' },
    ],
  },
  {
    type: 'trending',
    title: 'Python Data Science',
    instructor: 'Teacher One',
    price: '$159.99',
    image: 'https://images.unsplash.com/photo-1526379879527-8559ecfcaec0?w=400&h=300&fit=crop',
    description: 'Dive into data science with Python.',
    lessons: [
      { title: 'Data Analysis Basics', lessons: 45, chapters: 22, duration: '2hr 30min' },
    ],
  },
  {
    type: 'trending',
    title: 'Node.js Backend Development',
    instructor: 'Teacher One',
    price: '$139.99',
    image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=300&fit=crop',
    description: 'Build robust backends with Node.js.',
    lessons: [
      { title: 'Node Basics', lessons: 40, chapters: 20, duration: '2hr 15min' },
    ],
  },
  {
    type: 'trending',
    title: 'Mobile App Design',
    instructor: 'Teacher One',
    price: '$119.99',
    image: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&h=300&fit=crop',
    description: 'Design stunning mobile apps.',
    lessons: [
      { title: 'App Design Intro', lessons: 35, chapters: 18, duration: '2hr 00min' },
    ],
  },
  {
    type: 'trending',
    title: 'Machine Learning Basics',
    instructor: 'Teacher One',
    price: '$189.99',
    image: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400&h=300&fit=crop',
    description: 'Introduction to machine learning concepts.',
    lessons: [
      { title: 'ML Fundamentals', lessons: 50, chapters: 25, duration: '3hr 00min' },
    ],
  },
  {
    type: 'trending',
    title: 'Digital Marketing Strategy',
    instructor: 'Teacher One',
    price: '$99.99',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop',
    description: 'Master digital marketing strategies.',
    lessons: [
      { title: 'Marketing Basics', lessons: 30, chapters: 15, duration: '1hr 45min' },
    ],
  },
  {
    type: 'trending',
    title: 'Cloud Computing Fundamentals',
    instructor: 'Teacher One',
    price: '$169.99',
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=300&fit=crop',
    description: 'Learn cloud computing essentials.',
    lessons: [
      { title: 'Cloud Intro', lessons: 40, chapters: 20, duration: '2hr 15min' },
    ],
  },
  {
    type: 'trending',
    title: 'iOS Development with Swift',
    instructor: 'Teacher One',
    price: '$199.99',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=400&h=300&fit=crop',
    description: 'Build iOS apps with Swift.',
    lessons: [
      { title: 'Swift Basics', lessons: 45, chapters: 22, duration: '2hr 30min' },
    ],
  },
  {
    type: 'trending',
    title: 'Android App Development',
    instructor: 'Teacher One',
    price: '$179.99',
    image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&h=300&fit=crop',
    description: 'Develop Android apps from scratch.',
    lessons: [
      { title: 'Android Intro', lessons: 50, chapters: 25, duration: '3hr 00min' },
    ],
  },
  {
    type: 'trending',
    title: 'Web Security Essentials',
    instructor: 'Teacher One',
    price: '$149.99',
    image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&h=300&fit=crop',
    description: 'Secure your web applications.',
    lessons: [
      { title: 'Security Basics', lessons: 35, chapters: 18, duration: '2hr 00min' },
    ],
  },
  {
    type: 'trending',
    title: 'DevOps for Beginners',
    instructor: 'Teacher One',
    price: '$129.99',
    image: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=400&h=300&fit=crop',
    description: 'Introduction to DevOps practices.',
    lessons: [
      { title: 'DevOps Basics', lessons: 40, chapters: 20, duration: '2hr 15min' },
    ],
  },
  {
    type: 'trending',
    title: 'Blockchain Technology',
    instructor: 'Teacher One',
    price: '$219.99',
    image: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=400&h=300&fit=crop',
    description: 'Understand blockchain technology.',
    lessons: [
      { title: 'Blockchain Intro', lessons: 50, chapters: 25, duration: '3hr 00min' },
    ],
  },
  {
    type: 'trending',
    title: 'UI/UX Design Principles',
    instructor: 'Teacher One',
    price: '$109.99',
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=300&fit=crop',
    description: 'Learn UI/UX design principles.',
    lessons: [
      { title: 'Design Principles', lessons: 30, chapters: 15, duration: '1hr 45min' },
    ],
  },
  {
    type: 'trending',
    title: 'Graphic Design Advanced',
    instructor: 'Teacher One',
    price: '$139.99',
    image: 'https://images.unsplash.com/photo-1579264688258-cf3cbb55d4c8?w=400&h=300&fit=crop',
    description: 'Advanced techniques in graphic design.',
    lessons: [
      { title: 'Advanced Design', lessons: 40, chapters: 20, duration: '2hr 15min' },
    ],
  },
  {
    type: 'trending',
    title: 'Video Editing Masterclass',
    instructor: 'Teacher One',
    price: '$119.99',
    image: 'https://images.unsplash.com/photo-1581093458791-8a6b6d47d2b4?w=400&h=300&fit=crop',
    description: 'Master video editing skills.',
    lessons: [
      { title: 'Editing Basics', lessons: 35, chapters: 18, duration: '2hr 00min' },
    ],
  },
  {
    type: 'trending',
    title: 'Photography Fundamentals',
    instructor: 'Teacher One',
    price: '$89.99',
    image: 'https://images.unsplash.com/photo-1554048612-b6a482bc67e5?w=400&h=300&fit=crop',
    description: 'Learn the basics of photography.',
    lessons: [
      { title: 'Photography Intro', lessons: 30, chapters: 15, duration: '1hr 45min' },
    ],
  },
  {
    type: 'trending',
    title: 'Social Media Marketing',
    instructor: 'Teacher One',
    price: '$79.99',
    image: 'https://images.unsplash.com/photo-1432888622747-4eb9a8efeb07?w=400&h=300&fit=crop',
    description: 'Master social media marketing.',
    lessons: [
      { title: 'Social Media Basics', lessons: 25, chapters: 12, duration: '1hr 30min' },
    ],
  },

  // Popular Courses (20 courses)
  {
    type: 'popular',
    title: 'Web Development Bootcamp',
    instructor: 'Teacher One',
    price: '$99.99',
    image: 'https://images.unsplash.com/photo-1516321310762-479d72a09b33?w=400&h=300&fit=crop',
    description: 'Comprehensive web development training.',
    lessons: [
      { title: 'HTML Basics', lessons: 40, chapters: 20, duration: '2hr 15min' },
    ],
  },
  {
    type: 'popular',
    title: 'Digital Illustration',
    instructor: 'Teacher One',
    price: '$79.99',
    image: 'https://images.unsplash.com/photo-1542744173-05336fcc7ad4?w=400&h=300&fit=crop',
    description: 'Learn digital illustration techniques.',
    lessons: [
      { title: 'Illustration Intro', lessons: 30, chapters: 15, duration: '1hr 45min' },
    ],
  },
  {
    type: 'popular',
    title: '3D Animation Masterclass',
    instructor: 'Teacher One',
    price: '$199.99',
    image: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=400&h=300&fit=crop',
    description: 'Master 3D animation skills.',
    lessons: [
      { title: '3D Animation Basics', lessons: 50, chapters: 25, duration: '3hr 00min' },
    ],
  },
  {
    type: 'popular',
    title: 'JavaScript Fundamentals',
    instructor: 'Teacher One',
    price: '$49.99',
    image: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400&h=300&fit=crop',
    description: 'Learn the fundamentals of JavaScript.',
    lessons: [
      { title: 'JS Basics', lessons: 35, chapters: 18, duration: '2hr 00min' },
    ],
  },
  {
    type: 'popular',
    title: 'CSS Masterclass',
    instructor: 'Teacher One',
    price: '$39.99',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop',
    description: 'Master CSS styling techniques.',
    lessons: [
      { title: 'CSS Intro', lessons: 30, chapters: 15, duration: '1hr 45min' },
    ],
  },
  {
    type: 'popular',
    title: 'TypeScript for Beginners',
    instructor: 'Teacher One',
    price: '$59.99',
    image: 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?w=400&h=300&fit=crop',
    description: 'Get started with TypeScript.',
    lessons: [
      { title: 'TypeScript Basics', lessons: 35, chapters: 18, duration: '2hr 00min' },
    ],
  },
  {
    type: 'popular',
    title: 'Vue.js Complete Guide',
    instructor: 'Teacher One',
    price: '$89.99',
    image: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=400&h=300&fit=crop',
    description: 'Comprehensive Vue.js training.',
    lessons: [
      { title: 'Vue Basics', lessons: 40, chapters: 20, duration: '2hr 15min' },
    ],
  },
  {
    type: 'popular',
    title: 'Angular Framework',
    instructor: 'Teacher One',
    price: '$94.99',
    image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=300&fit=crop',
    description: 'Master the Angular framework.',
    lessons: [
      { title: 'Angular Intro', lessons: 45, chapters: 22, duration: '2hr 30min' },
    ],
  },
  {
    type: 'popular',
    title: 'React.js Advanced Patterns',
    instructor: 'Teacher One',
    price: '$119.99',
    image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=300&fit=crop',
    description: 'Explore advanced React patterns.',
    lessons: [
      { title: 'React Patterns', lessons: 50, chapters: 25, duration: '3hr 00min' },
    ],
  },
  {
    type: 'popular',
    title: 'Python for Data Analysis',
    instructor: 'Teacher One',
    price: '$69.99',
    image: 'https://images.unsplash.com/photo-1526379879527-8559ecfcaec0?w=400&h=300&fit=crop',
    description: 'Analyze data with Python.',
    lessons: [
      { title: 'Data Analysis', lessons: 40, chapters: 20, duration: '2hr 15min' },
    ],
  },
  {
    type: 'popular',
    title: 'Java Programming',
    instructor: 'Teacher One',
    price: '$79.99',
    image: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=400&h=300&fit=crop',
    description: 'Learn Java programming fundamentals.',
    lessons: [
      { title: 'Java Basics', lessons: 35, chapters: 18, duration: '2hr 00min' },
    ],
  },
  {
    type: 'popular',
    title: 'C# and .NET Development',
    instructor: 'Teacher One',
    price: '$89.99',
    image: 'https://images.unsplash.com/photo-1610563166150-b34df4f3bcd6?w=400&h=300&fit=crop',
    description: 'Develop with C# and .NET.',
    lessons: [
      { title: 'C# Intro', lessons: 40, chapters: 20, duration: '2hr 15min' },
    ],
  },
  {
    type: 'popular',
    title: 'SQL Database Design',
    instructor: 'Teacher One',
    price: '$59.99',
    image: 'https://images.unsplash.com/photo-1543946602-59c39ed10e6a?w=400&h=300&fit=crop',
    description: 'Design databases with SQL.',
    lessons: [
      { title: 'SQL Basics', lessons: 30, chapters: 15, duration: '1hr 45min' },
    ],
  },
  {
    type: 'popular',
    title: 'MongoDB Essentials',
    instructor: 'Teacher One',
    price: '$64.99',
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=400&h=300&fit=crop',
    description: 'Master MongoDB essentials.',
    lessons: [
      { title: 'MongoDB Intro', lessons: 35, chapters: 18, duration: '2hr 00min' },
    ],
  },
  {
    type: 'popular',
    title: 'AWS Cloud Practitioner',
    instructor: 'Teacher One',
    price: '$129.99',
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=300&fit=crop',
    description: 'Become an AWS cloud practitioner.',
    lessons: [
      { title: 'AWS Basics', lessons: 40, chapters: 20, duration: '2hr 15min' },
    ],
  },
  {
    type: 'popular',
    title: 'Docker and Kubernetes',
    instructor: 'Teacher One',
    price: '$109.99',
    image: 'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=400&h=300&fit=crop',
    description: 'Learn Docker and Kubernetes.',
    lessons: [
      { title: 'Docker Intro', lessons: 45, chapters: 22, duration: '2hr 30min' },
    ],
  },
  {
    type: 'popular',
    title: 'Git Version Control',
    instructor: 'Teacher One',
    price: '$29.99',
    image: 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=400&h=300&fit=crop',
    description: 'Master Git version control.',
    lessons: [
      { title: 'Git Basics', lessons: 25, chapters: 12, duration: '1hr 30min' },
    ],
  },
  {
    type: 'popular',
    title: 'Agile Methodology',
    instructor: 'Teacher One',
    price: '$44.99',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop',
    description: 'Learn Agile project management.',
    lessons: [
      { title: 'Agile Intro', lessons: 30, chapters: 15, duration: '1hr 45min' },
    ],
  },
  {
    type: 'popular',
    title: 'Project Management',
    instructor: 'Teacher One',
    price: '$54.99',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop',
    description: 'Master project management skills.',
    lessons: [
      { title: 'Project Basics', lessons: 35, chapters: 18, duration: '2hr 00min' },
    ],
  },
  {
    type: 'popular',
    title: 'Leadership Skills',
    instructor: 'Teacher One',
    price: '$39.99',
    image: 'https://images.unsplash.com/photo-1542744173-05336fcc7ad4?w=400&h=300&fit=crop',
    description: 'Develop essential leadership skills.',
    lessons: [
      { title: 'Leadership Fundamentals', lessons: 20, chapters: 10, duration: '1hr 15min' },
    ],
  },
];

const addCourses = async () => {
  try {
    console.log('Connecting to MongoDB with URI:', process.env.MONGODB_URI.replace(/:([^:@]+)@/, ':<hidden>@'));
    await connectDB();
    console.log('✅ Connected to MongoDB');

    const teacher = await User.findOne({ email: 'teacher@example.com' });
    if (!teacher) {
      console.error('❌ Teacher not found: teacher@example.com');
      await mongoose.connection.close();
      return;
    }
    console.log('✅ Found teacher:', teacher.email, 'ID:', teacher._id);

    const loginResponse = await axios.post('http://192.168.1.104:5000/api/auth/login', {
      email: 'teacher@example.com',
      password: 'password123',
    });
    const token = loginResponse.data.token;
    console.log('✅ Logged in as teacher, token received');

    let successCount = 0;
    let errorCount = 0;

    for (const course of courses) {
      try {
        const courseWithInstructor = {
          ...course,
          instructorId: teacher._id,
        };
        const response = await axios.post('http://192.168.1.104:5000/api/courses', courseWithInstructor, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        console.log(`✅ Added course: ${course.title}`);
        successCount++;
      } catch (error) {
        console.error(`❌ Failed to add: ${course.title}`, error.response ? error.response.data : error.message);
        errorCount++;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    console.log('\n📊 Summary:');
    console.log(`✅ Successfully added: ${successCount} courses`);
    console.log(`❌ Failed to add: ${errorCount} courses`);
    console.log(`📝 Total processed: ${courses.length} courses`);

    await mongoose.connection.close();
    console.log('✅ MongoDB connection closed');
  } catch (error) {
    console.error('🚨 Error adding courses:', error.message);
    await mongoose.connection.close();
  }
};

addCourses();