const axios = require('axios');

// جرب بكورس بسيط بدون lessons أولاً
const simpleCourse = {
  type: 'trending',
  title: 'Simple Test Course',
  instructor: 'Test Instructor',
  price: '$99.99',
  image: 'https://images.unsplash.com/photo-1542744173-05336fcc7ad4?w=400&h=300&fit=crop'
};

const testCourse = async () => {
  try {
    console.log('🚀 Testing with simple course...');
    const response = await axios.post('http://localhost:5000/api/courses', simpleCourse);
    console.log('✅ SUCCESS! Course created:', response.data);
  } catch (error) {
    console.error('❌ FULL ERROR:', error.response ? error.response.data : error.message);
  }
};

testCourse();