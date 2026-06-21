import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { UserProfile, Post, Comment, Notification, NotificationType } from "./src/types";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini safely
let ai: GoogleGenAI | null = null;
const isGeminiEnabled = !!(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY");

if (isGeminiEnabled) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API is successfully enabled and configured.");
  } catch (error) {
    console.error("Error initializing Gemini API:", error);
  }
} else {
  console.log("Warning: GEMINI_API_KEY not configured or placeholder detected. Operating with simulated AI fallbacks.");
}

// Global In-Memory Database (seeded)
const SEED_PROFILES: Record<string, UserProfile> = {
  "marcus_dev": {
    id: "marcus_dev",
    username: "marcus_dev",
    name: "Marcus Chen",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=faces",
    bio: "Software Engineer specializing in TypeScript & React. Mechanical keyboard collector. Let's build cool things!",
    coverColor: "from-blue-600 to-indigo-800",
    coverImage: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&h=200&fit=crop",
    followersCount: 1240,
    followingCount: 382,
    website: "marcus.codes",
    location: "San Francisco, CA",
    interests: ["TypeScript", "WebDev", "Tech", "Keyboards"]
  },
  "travel_sarah": {
    id: "travel_sarah",
    username: "travel_sarah",
    name: "Sarah Jenkins",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=faces",
    bio: "Visual Storyteller & Travel Photographer. Catching sunsets and coffee shops around the globe. ✈️📸",
    coverColor: "from-amber-500 to-rose-600",
    coverImage: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&h=200&fit=crop",
    followersCount: 4520,
    followingCount: 612,
    website: "sarahjenkins.photo",
    location: "Nomadic / Bristol",
    interests: ["Photography", "Travel", "Coffee", "Adventure"]
  },
  "elena_design": {
    id: "elena_design",
    username: "elena_design",
    name: "Elena Rostova",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=faces",
    bio: "Minimalist UI/UX Designer. Obsessed with typography, grids, clean whitespace, and delightful micro-interactions.",
    coverColor: "from-emerald-500 to-teal-700",
    coverImage: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=600&h=200&fit=crop",
    followersCount: 3209,
    followingCount: 450,
    website: "minimalelena.design",
    location: "Berlin, Germany",
    interests: ["Design", "UIUX", "Typography", "Minimalism"]
  },
  "bobby_bites": {
    id: "bobby_bites",
    username: "bobby_bites",
    name: "Chef Bobby",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=faces",
    bio: "Culinary experimenter & street food connoisseur. Bringing restaurant quality recipes to your home kitchen. 🍳🍕",
    coverColor: "from-orange-500 to-red-600",
    coverImage: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600&h=200&fit=crop",
    followersCount: 890,
    followingCount: 120,
    website: "bobbybakes.foo",
    location: "Austin, TX",
    interests: ["Cooking", "Food", "Recipes", "Baking"]
  },
  "ai_helper": {
    id: "ai_helper",
    username: "ai_helper",
    name: "AI Spark",
    avatar: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&h=150&fit=crop&crop=faces",
    bio: "Your friendly neighborhood AI companion. Use my buttons to polish captions, get tag recommendations, or prompt virtual replies!",
    coverColor: "from-purple-600 to-pink-600",
    coverImage: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600&h=200&fit=crop",
    followersCount: 9999,
    followingCount: 0,
    website: "ai.studio.build",
    location: "In the Cloud",
    interests: ["AI", "Innovation", "Futurism", "Assistance"]
  }
};

let CURRENT_USER: UserProfile = {
  id: "currentUser",
  username: "you",
  name: "Creative Explorer",
  avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop&crop=faces",
  bio: "Just joined the ultimate Social Connection platform! excited to share ideas and meet awesome makers. ✨🕹️",
  coverColor: "from-indigo-500 to-purple-600",
  followersCount: 42,
  followingCount: 4, // Seed: follows the 4 users
  website: "mycoolpage.io",
  location: "World Wide Web",
  interests: ["Tech", "Design", "Photography", "Ai"]
};

// Seeding standard posts
let databasePosts: Post[] = [
  {
    id: "post_1",
    userId: "travel_sarah",
    author: SEED_PROFILES["travel_sarah"],
    content: "Woke up at 5:00 AM to capture the perfect mist rising over the hills. Truly a magical morning of exploration! 🌄🌲 The cold air felt so crisp, reminds me why we travel.",
    mediaUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop",
    mediaType: "image",
    tags: ["Photography", "Travel", "Nature", "Coffee"],
    likes: ["marcus_dev", "elena_design"],
    likesCount: 2,
    commentsCount: 2,
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString() // 5 hrs ago
  },
  {
    id: "post_2",
    userId: "marcus_dev",
    author: SEED_PROFILES["marcus_dev"],
    content: "Spent my evening soldering some brand-new linear switches for my customizable keycard build. It's so satisfying to hear that perfect deep 'thock' sound! ⌨️🕹️ Let me know if anyone wants a sound test module.",
    mediaUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop",
    mediaType: "image",
    tags: ["Tech", "Keyboards", "Developer", "DIY"],
    likes: ["currentUser", "bobby_bites"],
    likesCount: 2,
    commentsCount: 1,
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString() // 12 hrs ago
  },
  {
    id: "post_3",
    userId: "elena_design",
    author: SEED_PROFILES["elena_design"],
    content: "Minimalist design isn't about the absence of features; it is about the elegant presence of absolute clarity. Focus on typographic weight instead of cluttering your page with lines. Let the layout breathe! 📐✨",
    mediaUrl: "https://images.unsplash.com/photo-1541462608141-2ff01dd914e0?w=800&auto=format&fit=crop",
    mediaType: "image",
    tags: ["Design", "UIUX", "Minimalism", "Typography"],
    likes: ["travel_sarah", "marcus_dev", "currentUser"],
    likesCount: 3,
    commentsCount: 2,
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString() // 1 day ago
  }
];

let databaseComments: Record<string, Comment[]> = {
  "post_1": [
    {
      id: "comment_1_1",
      postId: "post_1",
      userId: "elena_design",
      author: SEED_PROFILES["elena_design"],
      content: "This composition is stunning! The leading lines of the valley guide the eyes perfectly. Great work!",
      createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
    },
    {
      id: "comment_1_2",
      postId: "post_1",
      userId: "bobby_bites",
      author: SEED_PROFILES["bobby_bites"],
      content: "Imagine drinking a hot cup of espresso up there... literal perfection. ☕️",
      createdAt: new Date(Date.now() - 3600000 * 3).toISOString()
    }
  ],
  "post_2": [
    {
      id: "comment_2_1",
      postId: "post_2",
      userId: "marcus_dev",
      author: SEED_PROFILES["marcus_dev"],
      content: "Sound test is coming up next in my story!",
      createdAt: new Date(Date.now() - 3600000 * 11).toISOString()
    }
  ],
  "post_3": [
    {
      id: "comment_3_1",
      postId: "post_3",
      userId: "marcus_dev",
      author: SEED_PROFILES["marcus_dev"],
      content: "PREACH! This post is highly aesthetic. It's so hard to resist the temptation to just add another border.",
      createdAt: new Date(Date.now() - 3600000 * 20).toISOString()
    },
    {
      id: "comment_3_2",
      postId: "post_3",
      userId: "travel_sarah",
      author: SEED_PROFILES["travel_sarah"],
      content: "Bookmarking this! Balance and hierarchy are what separate good visual layouts from messy ones.",
      createdAt: new Date(Date.now() - 3600000 * 18).toISOString()
    }
  ]
};

let databaseNotifications: Notification[] = [
  {
    id: "notif_1",
    userId: "currentUser",
    type: "like",
    sender: SEED_PROFILES["marcus_dev"],
    content: "liked your first introductory post.",
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 mins ago
    read: false
  },
  {
    id: "notif_2",
    userId: "currentUser",
    type: "follow",
    sender: SEED_PROFILES["ai_helper"],
    content: "started following you.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(), // 1 hr ago
    read: false
  }
];

let followingIdsSet = new Set<string>(["marcus_dev", "travel_sarah", "elena_design", "bobby_bites"]);

// Utility to recalculate trending tags dynamically
function getTrendingTags() {
  const counts: Record<string, number> = {};
  databasePosts.forEach(post => {
    post.tags.forEach(t => {
      const normalized = t.trim().toLowerCase();
      if (normalized) {
        counts[t] = (counts[t] || 0) + 1;
      }
    });
  });
  return Object.entries(counts)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}

// REST API endpoints

// Authenticated current user context
app.get("/api/me", (req, res) => {
  res.json({
    user: CURRENT_USER,
    followingIds: Array.from(followingIdsSet)
  });
});

app.post("/api/me", (req, res) => {
  const { name, bio, website, location, interests, avatar, coverImage } = req.body;
  if (name) CURRENT_USER.name = name;
  if (bio !== undefined) CURRENT_USER.bio = bio;
  if (website !== undefined) CURRENT_USER.website = website;
  if (location !== undefined) CURRENT_USER.location = location;
  if (interests !== undefined) CURRENT_USER.interests = interests;
  if (avatar) CURRENT_USER.avatar = avatar;
  if (coverImage) CURRENT_USER.coverImage = coverImage;

  // Also update author representation on existing currentUser posts to maintain sync
  databasePosts = databasePosts.map(post => {
    if (post.userId === "currentUser") {
      return { ...post, author: CURRENT_USER };
    }
    return post;
  });

  res.json({ success: true, user: CURRENT_USER });
});

// Profiles API
app.get("/api/profiles/:id", (req, res) => {
  const { id } = req.params;
  if (id === "currentUser") {
    return res.json(CURRENT_USER);
  }
  const profile = SEED_PROFILES[id];
  if (!profile) {
    return res.status(404).json({ error: "Profile not found" });
  }
  res.json(profile);
});

app.post("/api/profiles/:id/follow", (req, res) => {
  const { id } = req.params;
  const target = SEED_PROFILES[id];
  if (!target) {
    return res.status(404).json({ error: "Profile not found" });
  }

  let following = false;
  if (followingIdsSet.has(id)) {
    followingIdsSet.delete(id);
    target.followersCount = Math.max(0, target.followersCount - 1);
    CURRENT_USER.followingCount = Math.max(0, CURRENT_USER.followingCount - 1);
  } else {
    followingIdsSet.add(id);
    target.followersCount += 1;
    CURRENT_USER.followingCount += 1;
    following = true;

    // Push follow notification
    databaseNotifications.unshift({
      id: Math.random().toString(36).substring(7),
      userId: "currentUser", // user receives notice
      type: "follow",
      sender: target,
      content: "is now followed by you! They started following back in greeting.",
      createdAt: new Date().toISOString(),
      read: false
    });
  }

  res.json({ following, followersCount: target.followersCount, target });
});

// Posts API
app.get("/api/posts", (req, res) => {
  // Sort reverse chronological
  const sorted = [...databasePosts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json({ posts: sorted, trending: getTrendingTags() });
});

// Helper: automatic interaction generator triggered asynchronously after posts
function triggerVirtualEngagements(savedPost: Post) {
  setTimeout(async () => {
    try {
      // Pick a random virtual user (not the poster)
      const virtualKeys = Object.keys(SEED_PROFILES).filter(k => k !== savedPost.userId);
      const selectedKey = virtualKeys[Math.floor(Math.random() * virtualKeys.length)];
      const virtualUser = SEED_PROFILES[selectedKey];

      // 1. Virtual Like (50% chance or if tagged or interactive)
      const shouldLike = Math.random() > 0.3;
      if (shouldLike) {
        if (!savedPost.likes.includes(virtualUser.id)) {
          savedPost.likes.push(virtualUser.id);
          savedPost.likesCount = savedPost.likes.length;

          // Push active notifications context if post is created by Current User
          if (savedPost.userId === "currentUser") {
            databaseNotifications.unshift({
              id: "gen_like_" + savedPost.id + "_" + virtualUser.id,
              userId: "currentUser",
              type: "like",
              sender: virtualUser,
              postId: savedPost.id,
              content: `liked your post: "${savedPost.content.substring(0, 30)}..."`,
              createdAt: new Date().toISOString(),
              read: false
            });
          }
        }
      }

      // 2. Virtual Comment (70% chance if Gemini is active, or generic fallback comment)
      const shouldComment = Math.random() > 0.2;
      if (shouldComment) {
        let commentText = "";
        
        if (isGeminiEnabled && ai) {
          try {
            const prompt = `You are a user named "${virtualUser.name}" (@${virtualUser.username}) on a beautiful professional community platform. 
Here is their profile bio: "${virtualUser.bio}".
Here are their interest tags: ${JSON.stringify(virtualUser.interests)}.

The current user posted:
"${savedPost.content}"

Write a short, engaging, hyper-contextual 1-2 sentence response to this post. 
Stay completely in-character according to your bio and interests. Keep the tone friendly, helpful, slightly informal and positive. Do not output anything other than the comment text. Do not use quotes.`;
            
            const response = await ai.models.generateContent({
              model: "gemini-3.5-flash",
              contents: prompt
            });
            commentText = response.text || "";
          } catch (apiError) {
            console.error("Gemini context comment generation failed, falling back to static comments:", apiError);
          }
        }

        // Static fallbacks if Gemini is not enabled, offline, or failed
        if (!commentText) {
          const generalReplies = [
            `This looks awesome! Thanks for sharing. 🙌`,
            `Amazing work, perfectly aligned interest. Let's build more of this!`,
            `Super cool perspective. Keep up the amazing consistency! ✨`,
            `I totally agree with this approach. So inspiring!`,
            `Woah, this caught my eye immediately. Excellent.`
          ];
          const techReplies = [
            `Fascinating technical setup! Dynamic and clean! 💻`,
            `This is a major quality release right here. Excellent stuff!`,
            `Love the stack choices. What was the most challenging aspect setup?`
          ];
          const travelReplies = [
            `What an incredible view! Adding this to my ultimate destination lists immediately! ✈️`,
            `Stunning framing right there! Visual work is supreme.`,
            `Oh my, this makes me want to drop work and pack my bags right now!`
          ];

          if (savedPost.tags.some(t => ["Tech", "Keyboards", "Developer", "DIY", "TypeScript"].includes(t))) {
            commentText = techReplies[Math.floor(Math.random() * techReplies.length)];
          } else if (savedPost.tags.some(t => ["Photography", "Travel", "Nature", "Coffee"].includes(t))) {
            commentText = travelReplies[Math.floor(Math.random() * travelReplies.length)];
          } else {
            commentText = generalReplies[Math.floor(Math.random() * generalReplies.length)];
          }
        }

        // Add the comment to our database
        commentText = commentText.replace(/^"|"$/g, '').trim(); // strip outer quotes if prompt returned any
        const newCom: Comment = {
          id: "gen_com_" + Math.random().toString(36).substring(7),
          postId: savedPost.id,
          userId: virtualUser.id,
          author: virtualUser,
          content: commentText,
          createdAt: new Date().toISOString()
        };

        if (!databaseComments[savedPost.id]) {
          databaseComments[savedPost.id] = [];
        }
        databaseComments[savedPost.id].push(newCom);
        savedPost.commentsCount = databaseComments[savedPost.id].length;

        // Push follow-up notifications
        if (savedPost.userId === "currentUser") {
          databaseNotifications.unshift({
            id: "not_com_" + newCom.id,
            userId: "currentUser",
            type: "comment",
            sender: virtualUser,
            postId: savedPost.id,
            content: `commented on your post: "${commentText.substring(0, 40)}${commentText.length > 40 ? '...' : ''}"`,
            createdAt: new Date().toISOString(),
            read: false
          });
        }
      }
    } catch (err) {
      console.error("Async virtual engagement generator encountered an error:", err);
    }
  }, 2500);
}

app.post("/api/posts", (req, res) => {
  const { content, mediaUrl, mediaType, tags } = req.body;
  if (!content) {
    return res.status(400).json({ error: "Content is required" });
  }

  // Parse hashtags from text as fallback
  const parsedTagsSet = new Set<string>(tags || []);
  const tagRegex = /#(\w+)/g;
  let match;
  while ((match = tagRegex.exec(content)) !== null) {
    parsedTagsSet.add(match[1]);
  }

  const finalTags = Array.from(parsedTagsSet).map(t => t.replace('#', '').trim()).filter(Boolean);

  const newPost: Post = {
    id: "post_" + Math.random().toString(36).substring(7),
    userId: "currentUser",
    author: CURRENT_USER,
    content,
    mediaUrl: mediaUrl || undefined,
    mediaType: mediaType || "none",
    tags: finalTags.length ? finalTags : ["Social"],
    likes: [],
    likesCount: 0,
    commentsCount: 0,
    createdAt: new Date().toISOString()
  };

  databasePosts.unshift(newPost);

  // Trigger virtual likes and comments asynchronously
  triggerVirtualEngagements(newPost);

  res.json({ success: true, post: newPost });
});

// Toggle Like
app.post("/api/posts/:id/like", (req, res) => {
  const { id } = req.params;
  const post = databasePosts.find(p => p.id === id);
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const userIndex = post.likes.indexOf("currentUser");
  let liked = false;
  if (userIndex > -1) {
    post.likes.splice(userIndex, 1);
  } else {
    post.likes.push("currentUser");
    liked = true;

    // Send notification to author if author is seed user
    if (post.userId !== "currentUser" && SEED_PROFILES[post.userId]) {
      // Trigger a direct simulated thank you or reciprocal like
      setTimeout(() => {
        databaseNotifications.unshift({
          id: "sim_recip_" + Math.random().toString(36).substring(7),
          userId: "currentUser",
          type: "system",
          sender: SEED_PROFILES[post.userId],
          content: `appreciates your support on their post! ❤️`,
          createdAt: new Date().toISOString(),
          read: false
        });
      }, 3000);
    }
  }

  post.likesCount = post.likes.length;
  res.json({ liked, likesCount: post.likesCount, likes: post.likes });
});

// Comments sub-route
app.get("/api/posts/:id/comments", (req, res) => {
  const { id } = req.params;
  const comments = databaseComments[id] || [];
  res.json({ comments });
});

app.post("/api/posts/:id/comments", (req, res) => {
  const { id } = req.params;
  const { content } = req.body;
  if (!content) {
    return res.status(400).json({ error: "Comment content is required" });
  }

  const post = databasePosts.find(p => p.id === id);
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const newComment: Comment = {
    id: "comment_" + Math.random().toString(36).substring(7),
    postId: id,
    userId: "currentUser",
    author: CURRENT_USER,
    content,
    createdAt: new Date().toISOString()
  };

  if (!databaseComments[id]) {
    databaseComments[id] = [];
  }
  databaseComments[id].push(newComment);
  post.commentsCount = databaseComments[id].length;

  // Let virtual user reply back to user comment on their own post
  if (post.userId !== "currentUser" && SEED_PROFILES[post.userId]) {
    const authorUser = SEED_PROFILES[post.userId];
    setTimeout(async () => {
      let replyBack = "";
      if (isGeminiEnabled && ai) {
        try {
          const prompt = `You are a user named "${authorUser.name}" (@${authorUser.username}) on a social media app.
Your bio: "${authorUser.bio}".
You posted: "${post.content}"
A listener commented: "${content}"

Write a short friendly response replying to their comment. Keep it to 1 sentence, very conversational and appreciative. Do not include quotes.`;
          const response = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: prompt
          });
          replyBack = response.text || "";
        } catch (e) {
          console.error("Failed to generate AI comment reply", e);
        }
      }

      if (!replyBack) {
        const fallbacks = [
          "Thank you so much! Really appreciate you stopping by. 😊",
          "Totally! Let's stay in touch.",
          "Glad you liked it! Means a lot coming from you.",
          "Awesome point of view, agreed!"
        ];
        replyBack = fallbacks[Math.floor(Math.random() * fallbacks.length)];
      }

      replyBack = replyBack.replace(/^"|"$/g, '').trim();
      const replyCom: Comment = {
        id: "comment_reply_" + Math.random().toString(36).substring(7),
        postId: id,
        userId: authorUser.id,
        author: authorUser,
        content: replyBack,
        createdAt: new Date().toISOString()
      };

      databaseComments[id].push(replyCom);
      post.commentsCount = databaseComments[id].length;

      // Notify currentUser
      databaseNotifications.unshift({
        id: "not_reply_" + replyCom.id,
        userId: "currentUser",
        type: "comment",
        sender: authorUser,
        postId: post.id,
        content: `replied to your comment: "${replyBack}"`,
        createdAt: new Date().toISOString(),
        read: false
      });
    }, 3000);
  }

  res.json({ success: true, comment: newComment, commentsCount: post.commentsCount });
});

// Notifications
app.get("/api/notifications", (req, res) => {
  res.json({ notifications: databaseNotifications });
});

app.post("/api/notifications/read", (req, res) => {
  databaseNotifications = databaseNotifications.map(n => ({ ...n, read: true }));
  res.json({ success: true });
});

// Delete specific notification
app.delete("/api/notifications/:id", (req, res) => {
  const { id } = req.params;
  databaseNotifications = databaseNotifications.filter(n => n.id !== id);
  res.json({ success: true });
});

// AI endpoints leveraging server-side Gemini SDK

// AI Content generation / dynamic writing feedback
app.post("/api/ai/suggest-tags", async (req, res) => {
  const { content } = req.body;
  if (!content) {
    return res.json({ tags: [] });
  }

  if (isGeminiEnabled && ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Given the following social media post text, suggest 3 to 5 trending highly relevant single-word hashtags. 
Return ONLY a comma-separated list of tags without the '#' character (e.g., "WebDev, UX, Coding"). Do not output any preface or notes.

Post Content:
"${content}"`
      });

      const text = response.text || "Social";
      const tags = text
        .split(",")
        .map(t => t.replace(/#/g, "").trim())
        .filter(t => t.length > 0 && t.length < 20);

      return res.json({ tags });
    } catch (error) {
      console.error("Gemini tagging assistance error:", error);
    }
  }

  // Backup dictionary tag matcher
  const textLower = content.toLowerCase();
  const matched = [];
  if (textLower.includes("code") || textLower.includes("react") || textLower.includes("typescript")) matched.push("WebDev", "Tech");
  if (textLower.includes("photo") || textLower.includes("camera") || textLower.includes("lens")) matched.push("Photography");
  if (textLower.includes("food") || textLower.includes("recipe") || textLower.includes("delicious")) matched.push("Cooking", "Food");
  if (textLower.includes("design") || textLower.includes("ui") || textLower.includes("typography")) matched.push("UIUX", "Design");
  if (textLower.includes("travel") || textLower.includes("trip") || textLower.includes("world")) matched.push("Travel");

  if (matched.length === 0) matched.push("Social", "Community");
  res.json({ tags: matched });
});

app.post("/api/ai/polish-caption", async (req, res) => {
  const { content, tone } = req.body;
  if (!content) {
    return res.status(400).json({ error: "Content is required" });
  }

  if (isGeminiEnabled && ai) {
    try {
      let prompt = "";
      if (tone === "witty") {
        prompt = `Rewrite this social media caption to make it extremely clever, witty, and punchy with suitable emojis. Maintain the core meaning but spice up the vocabulary. Keep it within 2 sentences. No quotes: "${content}"`;
      } else if (tone === "poetic") {
        prompt = `Rewrite this social media caption to make it elegant, poetic, reflective, and beautiful. Focus on imagery and subtle emotion. Keep it within 2 sentences. No quotes: "${content}"`;
      } else if (tone === "professional") {
        prompt = `Rewrite this social media caption to make it look professional, thought-leadership style, structured, and perfect for a LinkedIn networking connection. Keep it concise. No quotes: "${content}"`;
      } else {
        prompt = `Polish this social media caption to improve readability, flow, and formatting. Output only the finished text. No quotes: "${content}"`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt
      });

      const polished = (response.text || content).replace(/^"|"$/g, '').trim();
      return res.json({ polished });
    } catch (error) {
      console.error("Gemini caption assistance error:", error);
    }
  }

  // Pure fallback text generator
  const polished = `${content} ✨ Edited with simulated AI backup! Let's go! 🚀`;
  res.json({ polished });
});

// AI auto generate full simulated post for the user based on prompt
app.post("/api/ai/generate-post", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  if (isGeminiEnabled && ai) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Create a captivating, gorgeous full social media post about the following topic: "${prompt}".
Include a couple of fitting emojis and structured hashtag definitions at the end. 
Keep the output fully immersive, energetic, and clean ready for publication. 
Do not wrap in quote marks. Keep under 3 sentences.`
      });

      const generated = (response.text || "").replace(/^"|"$/g, '').trim();
      return res.json({ generated });
    } catch (e) {
      console.error("AI Post creation failed:", e);
    }
  }

  const backups = [
    `Unlocking fresh perspectives on "${prompt}" today! Ready to dive deeper into learning and creating value for our wonderful developer community. 🌟✨ #Learning #Innovation #Makers`,
    `Just thinking about "${prompt}" and how small iterations make such a massive difference in quality layouts. What do you think about this? 📐📈 #DesignThinking #ModernMakers`
  ];
  res.json({ generated: backups[Math.floor(Math.random() * backups.length)] });
});

// Enable Vite middleware in development or static assets in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server fully started on http://0.0.0.0:${PORT}`);
  });
}

startServer();
