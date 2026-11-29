import Onboarding from "../models/onboardingModal.js";
import Post from "../models/postModal.js";
import cloudinary from "../utils/cloudinaryConfig.js";
import streamifier from "streamifier";
import mongoose from "mongoose";

export const createPost = async (req, res) => {
  try {
    const user = req.user;
    const role = user.roles;
    const userId = user._id;
    const companyId = user.companyId || user.admin?.companyId;
    const {
      title,
      description,
      manualSummary,
      summary,
      category,
      isTemporary,
      visibleFrom,
      visibleTill,
      isPoll,
      pollOptions,
      isConfidential,
      allowedViewers,
      isPinned,
      pinScope,
      pinTargetRole,
      pinTargetIds,
      pinTargetNames,
      mandatoryInteraction,
      acknowledgers,
    } = req.body;

    // Validate required fields
    if (!title || !category) {
      return res.status(400).json({ message: "Title and category are required" });
    }

    // Validate role-based category
    const roleBasedCategories = {
      Admin: ["Policy Update", "Holiday Notice", "Company Announcement"],
      Manager: ["Team Update", "Hiring", "Shoutout"],
      Onboarding: [
        "Suggestion",
        "Help Request",
        "Feedback",
        "Achievement",
        "Completed Task",
      ],
    };
    if (!roleBasedCategories[role]?.includes(category)) {
      return res.status(400).json({ message: `Invalid category '${category}' for role '${role}'.` });
    }

    // Handle multiple attachments
    let attachmentFiles = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        try {
          const streamUpload = (buffer) =>
            new Promise((resolve, reject) => {
              const stream = cloudinary.uploader.upload_stream(
                { 
                  folder: "posts/attachments",
                  resource_type: "auto"
                },
                (error, result) => {
                  if (result) resolve(result);
                  else reject(error);
                }
              );
              streamifier.createReadStream(buffer).pipe(stream);
            });

          const result = await streamUpload(file.buffer);
          attachmentFiles.push({
            name: file.originalname,
            url: result.secure_url,
            type: file.mimetype,
            size: file.size,
            public_id: result.public_id,
          });
        } catch (uploadError) {
          console.error("File upload error:", uploadError);
          return res.status(500).json({ message: `Failed to upload file: ${file.originalname}` });
        }
      }
    }

    // Prepare poll options
    let pollOptionsArr = [];
    if (isPoll && pollOptions) {
      pollOptionsArr = Array.isArray(pollOptions)
        ? pollOptions.map((opt) => ({ optionText: opt }))
        : [{ optionText: pollOptions }];
    }

    // Convert string arrays to ObjectIds for references
    const allowedViewersIds = allowedViewers ? 
      (Array.isArray(allowedViewers) ? allowedViewers : [allowedViewers])
        .filter(id => mongoose.Types.ObjectId.isValid(id))
        .map(id => new mongoose.Types.ObjectId(id)) : [];

    const acknowledgersIds = acknowledgers ? 
      (Array.isArray(acknowledgers) ? acknowledgers : [acknowledgers])
        .filter(id => mongoose.Types.ObjectId.isValid(id))
        .map(id => new mongoose.Types.ObjectId(id)) : [];

    const pinTargetIdsArr = pinTargetIds ? 
      (Array.isArray(pinTargetIds) ? pinTargetIds : [pinTargetIds])
        .filter(id => mongoose.Types.ObjectId.isValid(id))
        .map(id => new mongoose.Types.ObjectId(id)) : [];

    const post = new Post({
      title,
      description,
      manualSummary,
      summary,
      category,
      createdBy: {
        role,
        userId,
        name: user.name || user.jobInfo?.name || "",
      },
      companyId,
      isTemporary,
      visibleFrom: visibleFrom || Date.now(),
      visibleTill: isTemporary ? visibleTill : undefined,
      isPoll,
      pollOptions: pollOptionsArr,
      isConfidential,
      allowedViewers: allowedViewersIds,
      isPinned,
      pinScope,
      pinTargetRole: pinScope === "custom" ? pinTargetRole : undefined,
      pinTargetIds: pinTargetIdsArr,
      pinTargetNames: pinTargetNames || [],
      mandatoryInteraction: mandatoryInteraction || false,
      acknowledgers: acknowledgersIds,
      acknowledgedBy: [],
      attachments: attachmentFiles,
      pollResponses: [],
      mentions: [],
      comments: [],
    });

    await post.save();
    
    // Populate the created post for response
    const populatedPost = await post.populate([
      {
        path: "createdBy.userId",
        select: "jobInfo.name profileImage",
      },
      {
        path: "allowedViewers",
        select: "jobInfo.name profileImage",
      },
      {
        path: "acknowledgers",
        select: "jobInfo.name profileImage",
      }
    ]);

    res.status(201).json({ message: "Post created successfully", post: populatedPost });
  } catch (error) {
    console.error("Create post error:", error);
    res.status(500).json({ message: error.message });
  }
};

export const getAllPosts = async (req, res) => {
  try {
    const userId = req.user?._id;
    const userRole = req.user?.roles;
    const { filterType } = req.query; // "all" or "my"

    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    // Build query based on user permissions
    let query = {};

    // Filter by user's posts if requested
    if (filterType === "my") {
      query["createdBy.userId"] = userId;
    }

    // Filter by visibility dates
    const now = new Date();
    query.$and = [
      {
        $or: [
          { visibleFrom: { $exists: false } },
          { visibleFrom: { $lte: now } }
        ]
      },
      {
        $or: [
          { visibleTill: { $exists: false } },
          { visibleTill: { $gte: now } }
        ]
      }
    ];

    // Filter confidential posts - only show if user is in allowedViewers
    query.$and.push({
      $or: [
        { isConfidential: { $ne: true } },
        { allowedViewers: userId }
      ]
    });

    // Filter pinned posts based on scope
    query.$and.push({
      $or: [
        { isPinned: { $ne: true } },
        { pinScope: "organization" },
        { 
          $and: [
            { pinScope: "custom" },
            { 
              $or: [
                { pinTargetIds: userId },
                { pinTargetRole: userRole }
              ]
            }
          ]
        }
      ]
    });

    const posts = await Post.find(query)
      .populate([
        {
          path: "createdBy.userId",
          select: "jobInfo.name profileImage",
        },
        {
          path: "mentions",
          select: "jobInfo.name profileImage",
        },
        {
          path: "acknowledgers",
          select: "jobInfo.name profileImage",
        },
        {
          path: "pollResponses.userId",
          select: "jobInfo.name profileImage",
        },
        {
          path: "allowedViewers",
          select: "jobInfo.name profileImage",
        },
        {
          path: "comments.userId",
          select: "jobInfo.name profileImage",
        },
        {
          path: "likes",
          select: "jobInfo.name profileImage",
        }
      ])
      .sort({ createdAt: -1, isPinned: -1 }); // Show newest first, pinned posts first

    if (!posts || posts.length === 0) {
      return res.status(200).json([]); // Return empty array instead of 404
    }

    // Transform the data to include computed fields and match frontend expectations
    const transformedPosts = posts.map(post => {
      const postObj = post.toObject();
      
      // Map createdBy to author for frontend compatibility
      postObj.author = {
        id: postObj.createdBy.userId,
        kind: postObj.createdBy.role,
        name: postObj.createdBy.name
      };
      
      // Add computed fields
      postObj.isVisible = true; // Already filtered above
      postObj.isLateViewer = post.visibleFrom ? 
        ((now - new Date(post.visibleFrom)) / (1000 * 60 * 60 * 24)) > 3 : false;
      
      // Add poll vote counts
      if (post.isPoll && post.pollResponses) {
        postObj.pollVoteCounts = {};
        post.pollResponses.forEach(response => {
          if (response.option) {
            postObj.pollVoteCounts[response.option] = (postObj.pollVoteCounts[response.option] || 0) + 1;
          }
        });
      }

      // Add user-specific flags
      if (userId) {
        postObj.userHasVoted = post.pollResponses?.some(r => r.userId && r.userId.toString() === userId.toString()) || false;
        postObj.userHasAcknowledged = post.acknowledgedBy?.includes(userId.toString()) || false;
        postObj.userVote = post.pollResponses?.find(r => r.userId && r.userId.toString() === userId.toString());
      } else {
        postObj.userHasVoted = false;
        postObj.userHasAcknowledged = false;
        postObj.userVote = null;
      }

      // Ensure all expected fields exist
      postObj.acknowledgedBy = postObj.acknowledgedBy || [];
      postObj.acknowledgers = postObj.acknowledgers || [];
      postObj.pollResponses = postObj.pollResponses || [];
      postObj.attachments = postObj.attachments || [];
      postObj.allowedViewers = postObj.allowedViewers || [];
      postObj.pinTargetNames = postObj.pinTargetNames || [];

      return postObj;
    });

    res.status(200).json(transformedPosts);
  } catch (error) {
    console.error("Error fetching posts:", error);
    res.status(500).json({ message: error.message });
  }
};

export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const loggedInUserId = req.user?.id || req.user?._id;

    if (!loggedInUserId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Check if user is the author of the post
    if (post.createdBy.userId.toString() !== loggedInUserId.toString()) {
      return res
        .status(403)
        .json({ message: "You are not authorized to delete this post" });
    }

    // Delete attachments from cloudinary if they exist
    if (post.attachments && post.attachments.length > 0) {
      for (const attachment of post.attachments) {
        if (attachment.public_id) {
          try {
            await cloudinary.uploader.destroy(attachment.public_id);
          } catch (cloudinaryError) {
            console.error("Error deleting attachment from cloudinary:", cloudinaryError);
          }
        }
      }
    }

    // Delete the post
    await Post.findByIdAndDelete(id);

    return res.status(200).json({ message: "Post deleted successfully" });
  } catch (error) {
    console.error("Delete post error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

export const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;
    const {
      title,
      description,
      manualSummary,
      summary,
      category,
      isTemporary,
      visibleFrom,
      visibleTill,
      isPoll,
      pollOptions,
      isConfidential,
      allowedViewers,
      isPinned,
      pinScope,
      pinTargetRole,
      pinTargetIds,
      pinTargetNames,
      mandatoryInteraction,
      acknowledgers,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Check authorization - only author can update
    if (post.createdBy.userId.toString() !== user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Unauthorized to update this post" });
    }

    // Handle new attachments
    let newAttachments = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        try {
          const streamUpload = (buffer) =>
            new Promise((resolve, reject) => {
              const stream = cloudinary.uploader.upload_stream(
                { 
                  folder: "posts/attachments",
                  resource_type: "auto"
                },
                (error, result) => {
                  if (result) resolve(result);
                  else reject(error);
                }
              );
              streamifier.createReadStream(buffer).pipe(stream);
            });

          const result = await streamUpload(file.buffer);
          newAttachments.push({
            name: file.originalname,
            url: result.secure_url,
            type: file.mimetype,
            size: file.size,
            public_id: result.public_id,
          });
        } catch (uploadError) {
          console.error("File upload error:", uploadError);
          return res.status(500).json({ message: `Failed to upload file: ${file.originalname}` });
        }
      }
    }

    // Update post fields
    if (title) post.title = title;
    if (description !== undefined) post.description = description;
    if (manualSummary !== undefined) post.manualSummary = manualSummary;
    if (summary !== undefined) post.summary = summary;
    if (category) post.category = category;
    if (isTemporary !== undefined) post.isTemporary = isTemporary;
    if (visibleFrom) post.visibleFrom = visibleFrom;
    if (visibleTill !== undefined) post.visibleTill = isTemporary ? visibleTill : undefined;
    if (isPoll !== undefined) post.isPoll = isPoll;
    if (isConfidential !== undefined) post.isConfidential = isConfidential;
    if (isPinned !== undefined) post.isPinned = isPinned;
    if (pinScope) post.pinScope = pinScope;
    if (mandatoryInteraction !== undefined) post.mandatoryInteraction = mandatoryInteraction;

    // Update poll options if provided
    if (isPoll && pollOptions) {
      post.pollOptions = Array.isArray(pollOptions)
        ? pollOptions.map((opt) => ({ optionText: opt }))
        : [{ optionText: pollOptions }];
    }

    // Update arrays
    if (allowedViewers) {
      post.allowedViewers = Array.isArray(allowedViewers) ? allowedViewers : [allowedViewers];
    }
    if (acknowledgers) {
      post.acknowledgers = Array.isArray(acknowledgers) ? acknowledgers : [acknowledgers];
    }
    if (pinTargetIds) {
      post.pinTargetIds = Array.isArray(pinTargetIds) ? pinTargetIds : [pinTargetIds];
    }
    if (pinTargetNames) {
      post.pinTargetNames = Array.isArray(pinTargetNames) ? pinTargetNames : [pinTargetNames];
    }

    // Add new attachments to existing ones
    if (newAttachments.length > 0) {
      post.attachments = [...(post.attachments || []), ...newAttachments];
    }

    const updatedPost = await post.save();
    
    const populatedPost = await updatedPost.populate([
      {
        path: "createdBy.userId",
        select: "jobInfo.name profileImage",
      },
      {
        path: "allowedViewers",
        select: "jobInfo.name profileImage",
      },
      {
        path: "acknowledgers",
        select: "jobInfo.name profileImage",
      }
    ]);

    res.status(200).json({ message: "Post updated successfully", post: populatedPost });
  } catch (error) {
    console.error("Error updating post:", error);
    res.status(500).json({ message: "Something went wrong while updating the post." });
  }
};

export const acknowledgePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const userRole = req.user.roles;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Check if post requires mandatory interaction
    if (post.mandatoryInteraction && post.acknowledgers && post.acknowledgers.length > 0) {
      const isInAcknowledgers = post.acknowledgers.some(ack => 
        ack.toString() === userId.toString()
      );
      if (!isInAcknowledgers) {
        return res.status(403).json({ message: "You are not required to acknowledge this post" });
      }
    }

    // Only add if not already acknowledged
    if (!post.acknowledgedBy) post.acknowledgedBy = [];
    if (!post.acknowledgedBy.includes(userId.toString())) {
      post.acknowledgedBy.push(userId);
      await post.save();
    }

    res.status(200).json({ 
      message: "Post acknowledged successfully", 
      acknowledgedBy: post.acknowledgedBy 
    });
  } catch (error) {
    console.error("Acknowledge post error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const votePoll = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const userRole = req.user.roles;
    const { option, justification } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }
    if (!option || !justification) {
      return res.status(400).json({ message: "Option and justification are required" });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    if (!post.isPoll) {
      return res.status(400).json({ message: "This post is not a poll" });
    }

    // Validate that the option exists in poll options
    const validOptions = post.pollOptions.map(opt => opt.optionText);
    if (!validOptions.includes(option)) {
      return res.status(400).json({ message: "Invalid poll option" });
    }

    if (!post.pollResponses) post.pollResponses = [];
    
    // Prevent duplicate voting
    const alreadyVoted = post.pollResponses.find(r => r.userId.toString() === userId.toString());
    if (alreadyVoted) {
      return res.status(400).json({ message: "You have already voted in this poll" });
    }

    // Add the vote with role information
    post.pollResponses.push({ 
      userId, 
      role: userRole,
      option, 
      justification,
      votedAt: new Date()
    });

    // Update vote count for the option
    const optionIndex = post.pollOptions.findIndex(opt => opt.optionText === option);
    if (optionIndex !== -1) {
      post.pollOptions[optionIndex].voteCount = (post.pollOptions[optionIndex].voteCount || 0) + 1;
    }

    await post.save();

    // Populate the response for better data
    const populatedPost = await post.populate([
      {
        path: "pollResponses.userId",
        select: "jobInfo.name profileImage",
      }
    ]);

    res.status(200).json({ 
      message: "Vote recorded successfully", 
      pollResponses: populatedPost.pollResponses 
    });
  } catch (error) {
    console.error("Vote poll error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await Post.findById(id)
      .populate([
        {
          path: "createdBy.userId",
          select: "jobInfo.name profileImage",
        },
        {
          path: "mentions",
          select: "jobInfo.name profileImage",
        },
        {
          path: "acknowledgers",
          select: "jobInfo.name profileImage",
        },
        {
          path: "pollResponses.userId",
          select: "jobInfo.name profileImage",
        },
        {
          path: "allowedViewers",
          select: "jobInfo.name profileImage",
        }
      ]);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Check visibility
    const now = new Date();
    if (post.visibleFrom && now < new Date(post.visibleFrom)) {
      return res.status(403).json({ message: "Post is not yet visible" });
    }
    if (post.visibleTill && now > new Date(post.visibleTill)) {
      return res.status(403).json({ message: "Post is no longer visible" });
    }

    // Check confidential access
    if (post.isConfidential && !post.allowedViewers.includes(userId)) {
      return res.status(403).json({ message: "Access denied to confidential post" });
    }

    // Transform post data
    const postObj = post.toObject();
    postObj.author = {
      id: postObj.createdBy.userId,
      kind: postObj.createdBy.role,
      name: postObj.createdBy.name
    };

    // Add user-specific flags
    if (userId) {
      postObj.userHasVoted = post.pollResponses?.some(r => r.userId && r.userId.toString() === userId.toString()) || false;
      postObj.userHasAcknowledged = post.acknowledgedBy?.includes(userId.toString()) || false;
      postObj.userVote = post.pollResponses?.find(r => r.userId && r.userId.toString() === userId.toString());
    }

    res.status(200).json(postObj);
  } catch (error) {
    console.error("Error fetching post:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getUserPosts = async (req, res) => {
  try {
    const userId = req.user?._id;
    const { page = 1, limit = 10 } = req.query;

    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const skip = (page - 1) * limit;

    const posts = await Post.find({ "createdBy.userId": userId })
      .populate([
        {
          path: "createdBy.userId",
          select: "jobInfo.name profileImage",
        }
      ])
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Post.countDocuments({ "createdBy.userId": userId });

    const transformedPosts = posts.map(post => {
      const postObj = post.toObject();
      postObj.author = {
        id: postObj.createdBy.userId,
        kind: postObj.createdBy.role,
        name: postObj.createdBy.name
      };
      return postObj;
    });

    res.status(200).json({
      posts: transformedPosts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalPosts: total,
        hasNext: skip + posts.length < total,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error("Error fetching user posts:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const likePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Initialize likes array if it doesn't exist
    if (!post.likes) post.likes = [];

    // Check if user already liked
    if (post.likes.includes(userId)) {
      return res.status(400).json({ message: "Post already liked" });
    }

    post.likes.push(userId);
    await post.save();

    res.status(200).json({ 
      message: "Post liked successfully", 
      likes: post.likes 
    });
  } catch (error) {
    console.error("Like post error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const unlikePost = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (!post.likes) post.likes = [];

    // Remove like
    post.likes = post.likes.filter(likeId => likeId.toString() !== userId.toString());
    await post.save();

    res.status(200).json({ 
      message: "Post unliked successfully", 
      likes: post.likes 
    });
  } catch (error) {
    console.error("Unlike post error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const addComment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;
    const userRole = req.user.roles;
    const { text, isAnonymous = false, visibleToHROnly = false } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    if (!text || text.trim().length === 0) {
      return res.status(400).json({ message: "Comment text is required" });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Initialize comments array if it doesn't exist
    if (!post.comments) post.comments = [];

    const newComment = {
      userId,
      role: userRole,
      text: text.trim(),
      isAnonymous,
      visibleToHROnly,
      createdAt: new Date()
    };

    post.comments.push(newComment);
    await post.save();

    // Populate the comment with user info using the correct model
    const populatedPost = await post.populate([
      {
        path: "comments.userId",
        select: "jobInfo.name profileImage",
        model: userRole // Use the user's role to determine the model
      }
    ]);

    const addedComment = populatedPost.comments[populatedPost.comments.length - 1];

    res.status(201).json({ 
      message: "Comment added successfully", 
      comment: addedComment 
    });
  } catch (error) {
    console.error("Add comment error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const { id, commentId } = req.params;
    const userId = req.user._id;
    const userRole = req.user.roles;

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({ message: "Invalid post or comment ID" });
    }

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (!post.comments) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const commentIndex = post.comments.findIndex(comment => 
      comment._id.toString() === commentId
    );

    if (commentIndex === -1) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const comment = post.comments[commentIndex];

    // Check if user can delete the comment (author or admin/manager)
    const canDelete = comment.userId.toString() === userId.toString() || 
                     userRole === "Admin" || 
                     userRole === "Manager";

    if (!canDelete) {
      return res.status(403).json({ message: "You are not authorized to delete this comment" });
    }

    // Remove the comment
    post.comments.splice(commentIndex, 1);
    await post.save();

    res.status(200).json({ message: "Comment deleted successfully" });
  } catch (error) {
    console.error("Delete comment error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
