// Test script for comment functionality
// Run with: node test-comment.js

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

async function testCommentFunctionality() {
  try {
    console.log('🧪 Testing Comment Functionality...\n');

    // 1. Get all posts to find one to comment on
    console.log('1. Fetching posts...');
    const postsResponse = await api.get('/post');
    const posts = postsResponse.data;
    
    if (posts.length === 0) {
      console.log('❌ No posts found. Please create a post first.');
      return;
    }

    const testPost = posts[0];
    console.log(`✅ Found post: "${testPost.title}" (ID: ${testPost._id})`);

    // 2. Add a comment
    console.log('\n2. Adding a comment...');
    const commentData = {
      text: 'This is a test comment from the test script!',
      isAnonymous: false,
      visibleToHROnly: false
    };

    const commentResponse = await api.post(`/post/${testPost._id}/comments`, commentData);
    console.log('✅ Comment added successfully:', commentResponse.data);

    // 3. Get the post again to see the comment
    console.log('\n3. Fetching post with comments...');
    const updatedPostResponse = await api.get(`/post/${testPost._id}`);
    const updatedPost = updatedPostResponse.data;
    
    console.log(`✅ Post now has ${updatedPost.comments?.length || 0} comments`);
    
    if (updatedPost.comments && updatedPost.comments.length > 0) {
      const latestComment = updatedPost.comments[updatedPost.comments.length - 1];
      console.log('📝 Latest comment:', {
        text: latestComment.text,
        author: latestComment.userId?.jobInfo?.name || 'Unknown',
        createdAt: new Date(latestComment.createdAt).toLocaleString()
      });
    }

    // 4. Test like functionality
    console.log('\n4. Testing like functionality...');
    const likeResponse = await api.post(`/post/${testPost._id}/like`);
    console.log('✅ Post liked successfully:', likeResponse.data);

    // 5. Get post again to see likes
    const postWithLikesResponse = await api.get(`/post/${testPost._id}`);
    const postWithLikes = postWithLikesResponse.data;
    console.log(`✅ Post now has ${postWithLikes.likes?.length || 0} likes`);

    console.log('\n🎉 All comment and like tests passed!');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    
    if (error.response?.status === 401) {
      console.log('💡 Make sure to set a valid TEST_TOKEN in the script');
    }
  }
}

// Run the test
testCommentFunctionality().catch(console.error); 