import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import Storage "mo:caffeineai-object-storage/Storage";
import Map "mo:core/Map";
import List "mo:core/List";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";



actor {
  include MixinObjectStorage();

  // Types
  type UserId = Principal;
  type PostId = Nat;
  type CommentId = Nat;

  public type UserProfile = {
    username : Text;
    bio : Text;
    avatar : ?Storage.ExternalBlob;
  };

  type Post = {
    id : PostId;
    author : UserId;
    content : Text;
    link : ?Text;
    image : ?Storage.ExternalBlob;
    timestamp : Time.Time;
  };

  type Comment = {
    id : CommentId;
    postId : PostId;
    author : UserId;
    content : Text;
    timestamp : Time.Time;
  };

  // State
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  let userProfiles = Map.empty<UserId, UserProfile>();
  let posts = Map.empty<PostId, Post>();
  let comments = Map.empty<CommentId, Comment>();
  let likes = Map.empty<PostId, List.List<UserId>>();
  var nextPostId = 0;
  var nextCommentId = 0;

  // Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func createOrUpdateProfile(username : Text, bio : Text, avatar : ?Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create or update profiles");
    };

    let profile : UserProfile = {
      username;
      bio;
      avatar;
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getProfile(userId : UserId) : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(userId);
  };

  public query ({ caller }) func getCallerProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  // Post Management
  public shared ({ caller }) func createPost(content : Text, link : ?Text, image : ?Storage.ExternalBlob) : async PostId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create posts");
    };

    let postId = nextPostId;
    nextPostId += 1;

    let post : Post = {
      id = postId;
      author = caller;
      content;
      link;
      image;
      timestamp = Time.now();
    };

    posts.add(postId, post);
    postId;
  };

  public shared ({ caller }) func updatePost(postId : PostId, content : Text, link : ?Text, image : ?Storage.ExternalBlob) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update posts");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        if (post.author != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the author or admin can update this post");
        };
        let updatedPost : Post = {
          id = postId;
          author = post.author;
          content;
          link;
          image;
          timestamp = post.timestamp;
        };
        posts.add(postId, updatedPost);
      };
    };
  };

  public shared ({ caller }) func deletePost(postId : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete posts");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) {
        if (post.author != caller and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the author or admin can delete this post");
        };
        posts.remove(postId);
      };
    };
  };

  public query ({ caller }) func getPost(postId : PostId) : async ?Post {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view posts");
    };
    posts.get(postId);
  };

  public query ({ caller }) func getAllPosts() : async [Post] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view posts");
    };
    posts.values().toArray();
  };

  public query ({ caller }) func getUserPosts(userId : UserId) : async [Post] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view posts");
    };
    posts.values().toArray().filter(func(post) { post.author == userId });
  };

  // Likes
  public shared ({ caller }) func toggleLike(postId : PostId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can like posts");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?_) {
        let currentLikes = switch (likes.get(postId)) {
          case (null) { List.empty<UserId>() };
          case (?list) { list };
        };

        let alreadyLiked = currentLikes.any(func(userId) { userId == caller });

        if (alreadyLiked) {
          let filteredLikes = currentLikes.filter(func(userId) { userId != caller });
          likes.add(postId, filteredLikes);
        } else {
          currentLikes.add(caller);
          likes.add(postId, currentLikes);
        };
      };
    };
  };

  public query ({ caller }) func getPostLikes(postId : PostId) : async [UserId] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view likes");
    };
    switch (likes.get(postId)) {
      case (null) { [] };
      case (?list) { list.toArray() };
    };
  };

  // Comments
  public shared ({ caller }) func addComment(postId : PostId, content : Text) : async CommentId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can comment");
    };

    switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?_) {
        let commentId = nextCommentId;
        nextCommentId += 1;

        let comment : Comment = {
          id = commentId;
          postId;
          author = caller;
          content;
          timestamp = Time.now();
        };

        comments.add(commentId, comment);
        commentId;
      };
    };
  };

  public query ({ caller }) func getPostComments(postId : PostId) : async [Comment] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view comments");
    };
    comments.values().toArray().filter(func(comment) { comment.postId == postId });
  };

  // Feed
  module Post {
    public func compareByTimestampDesc(post1 : Post, post2 : Post) : Order.Order {
      if (post1.timestamp > post2.timestamp) { #less } else if (post1.timestamp < post2.timestamp) {
        #greater;
      } else { #equal };
    };
  };

  public query ({ caller }) func getFeed() : async [Post] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view feed");
    };
    posts.values().toArray().sort(Post.compareByTimestampDesc);
  };

  public query ({ caller }) func getUserFeed(userId : UserId) : async [Post] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view feed");
    };
    posts.values().toArray().filter(func(post) { post.author == userId }).sort(Post.compareByTimestampDesc);
  };
};
