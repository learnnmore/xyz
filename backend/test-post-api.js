// Simple test script for Post API functionality
// Run with: node test-post-api.js

import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api/v1';
const TEST_TOKEN = 'your-test-token-here'; // Replace with actual token

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Authorization': `Bearer ${TEST_TOKEN}`,
    'Content-Type': 'application/json'
  }
});

// Test functions
async function testCreatePost() {
  try {
    const postData = {
      title: "Test Post",
      description: "This is a test post description",
      category: "Suggestion",
      isPoll: false,
      isConfidential: false,
      isPinned: false
    };

    const response = await api.post('/post', postData);
    console.log('✅ Create Post:', response.data);
    return response.data.post._id;
  } catch (error) {
    console.error('❌ Create Post Error:', error.response?.data || error.message);
  }
}

async function testGetAllPosts() {
  try {
    const response = await api.get('/post');
    console.log('✅ Get All Posts:', response.data.length, 'posts found');
  } catch (error) {
    console.error('❌ Get All Posts Error:', error.response?.data || error.message);
  }
}

async function testGetUserPosts() {
  try {
    const response = await api.get('/post/my');
    console.log('✅ Get User Posts:', response.data.posts.length, 'posts found');
  } catch (error) {
    console.error('❌ Get User Posts Error:', error.response?.data || error.message);
  }
}

async function testCreatePollPost() {
  try {
    const pollData = {
      title: "Test Poll",
      description: "This is a test poll",
      category: "Suggestion",
      isPoll: true,
      pollOptions: ["Option 1", "Option 2", "Option 3"],
      isConfidential: false,
      isPinned: false
    };

    const response = await api.post('/post', pollData);
    console.log('✅ Create Poll Post:', response.data);
    return response.data.post._id;
  } catch (error) {
    console.error('❌ Create Poll Post Error:', error.response?.data || error.message);
  }
}

async function testVotePoll(postId) {
  try {
    const voteData = {
      option: "Option 1",
      justification: "This is my choice"
    };

    const response = await api.post(`/post/${postId}/vote`, voteData);
    console.log('✅ Vote Poll:', response.data);
  } catch (error) {
    console.error('❌ Vote Poll Error:', error.response?.data || error.message);
  }
}

async function testAcknowledgePost(postId) {
  try {
    const response = await api.patch(`/post/${postId}/acknowledge`);
    console.log('✅ Acknowledge Post:', response.data);
  } catch (error) {
    console.error('❌ Acknowledge Post Error:', error.response?.data || error.message);
  }
}

async function testLikePost(postId) {
  try {
    const response = await api.post(`/post/${postId}/like`);
    console.log('✅ Like Post:', response.data);
  } catch (error) {
    console.error('❌ Like Post Error:', error.response?.data || error.message);
  }
}

async function testAddComment(postId) {
  try {
    const commentData = {
      text: "This is a test comment",
      isAnonymous: false,
      visibleToHROnly: false
    };

    const response = await api.post(`/post/${postId}/comments`, commentData);
    console.log('✅ Add Comment:', response.data);
  } catch (error) {
    console.error('❌ Add Comment Error:', error.response?.data || error.message);
  }
}

// Run tests
async function runTests() {
  console.log('🚀 Starting Post API Tests...\n');

  // Test basic functionality
  await testGetAllPosts();
  await testGetUserPosts();

  // Test post creation
  const postId = await testCreatePost();
  if (postId) {
    await testAcknowledgePost(postId);
    await testLikePost(postId);
    await testAddComment(postId);
  }

  // Test poll functionality
  const pollId = await testCreatePollPost();
  if (pollId) {
    await testVotePoll(pollId);
  }

  console.log('\n✅ All tests completed!');
}

// Uncomment to run tests
// runTests().catch(console.error);

export { runTests }; 