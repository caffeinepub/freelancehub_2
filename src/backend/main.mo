import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import List "mo:core/List";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Authorization mixin integration
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Container for ProjectId and ReviewId to support persistent state & cycles.
  var nextProjectId = 0;
  var nextReviewId = 0;

  // Types
  public type UserRole = {
    #client;
    #freelancer;
  };

  public type Project = {
    id : Nat;
    title : Text;
    description : Text;
    budgetRange : (Nat, Nat); // (min, max)
    requiredSkills : [Text];
    deadline : Time.Time;
    owner : Principal;
  };

  public type Bid = {
    projectId : Nat;
    freelancer : Principal;
    amount : Nat;
    deliveryTimeline : Text;
    coverLetter : Text;
  };

  public type Message = {
    sender : Principal;
    content : Text;
    timestamp : Time.Time;
  };

  public type Review = {
    reviewer : Principal;
    reviewee : Principal;
    rating : Nat; // 1-5
    comment : Text;
    reviewId : Nat; // Unique review identifier
  };

  public type FreelancerProfile = {
    skills : [Text];
    portfolio : [Text];
    hourlyRate : Nat;
    pastProjects : [Text];
    summary : Text;
  };

  public type PartialFreelancerProfile = {
    skills : [Text];
    portfolio : [Text];
    hourlyRate : Nat;
    pastProjects : [Text];
    summary : Text;
  };

  // Comparison modules
  module Review {
    public func compare(r1 : Review, r2 : Review) : Order.Order {
      if (r1.reviewId < r2.reviewId) {
        #less;
      } else if (r1.reviewId > r2.reviewId) {
        #greater;
      } else {
        #equal;
      };
    };
    public func compareByRating(r1 : Review, r2 : Review) : Order.Order {
      Nat.compare(r1.rating, r2.rating);
    };
  };

  module Bid {
    public func compare(b1 : Bid, b2 : Bid) : Order.Order {
      if (b1.projectId < b2.projectId) {
        #less;
      } else if (b1.projectId > b2.projectId) {
        #greater;
      } else {
        #equal;
      };
    };
    public func compareByAmount(b1 : Bid, b2 : Bid) : Order.Order {
      Nat.compare(b1.amount, b2.amount);
    };
  };

  module Project {
    public func compare(p1 : Project, p2 : Project) : Order.Order {
      if (p1.id < p2.id) {
        #less;
      } else if (p1.id > p2.id) {
        #greater;
      } else {
        #equal;
      };
    };
    public func compareByBudget(p1 : Project, p2 : Project) : Order.Order {
      if (p1.budgetRange.0 < p2.budgetRange.0) {
        #less;
      } else if (p1.budgetRange.0 > p2.budgetRange.0) {
        #greater;
      } else {
        Nat.compare(p1.budgetRange.1, p2.budgetRange.1);
      };
    };
  };

  // Persistence
  var projects = Map.empty<Nat, Project>();
  var bids = Map.empty<Nat, List.List<Bid>>();
  var messages = Map.empty<Nat, List.List<Message>>();
  var reviews = Map.empty<Text, List.List<Review>>();
  var profiles = Map.empty<Principal, FreelancerProfile>();
  var userRoles = Map.empty<Principal, UserRole>();

  // Helper function to check if caller is project participant
  func isProjectParticipant(caller : Principal, projectId : Nat) : Bool {
    switch (projects.get(projectId)) {
      case (null) { false };
      case (?project) {
        if (project.owner == caller) {
          return true;
        };
        // Check if caller has submitted a bid
        switch (bids.get(projectId)) {
          case (null) { false };
          case (?bidList) {
            bidList.toArray().any(func(bid : Bid) : Bool { bid.freelancer == caller });
          };
        };
      };
    };
  };

  // User role management
  public shared ({ caller }) func setUserRole(role : UserRole) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can set their role");
    };
    userRoles.add(caller, role);
  };

  public query ({ caller }) func getUserRole() : async ?UserRole {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their role");
    };
    userRoles.get(caller);
  };

  // Project Management
  public shared ({ caller }) func createProject(title : Text, description : Text, budgetRange : (Nat, Nat), requiredSkills : [Text], deadline : Time.Time) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create projects");
    };

    // Verify caller is a client
    switch (userRoles.get(caller)) {
      case (null) { Runtime.trap("User role not set. Please set your role first.") };
      case (?role) {
        if (role != #client) {
          Runtime.trap("Only clients can create projects");
        };
      };
    };

    let projectId = nextProjectId;
    let project : Project = {
      id = projectId;
      title;
      description;
      budgetRange;
      requiredSkills;
      deadline;
      owner = caller;
    };
    projects.add(projectId, project);
    nextProjectId += 1;
    projectId;
  };

  public query ({ caller }) func getAllProjects() : async [Project] {
    // Public access - anyone can view available projects
    projects.values().toArray().sort();
  };

  public query ({ caller }) func getProjectsBySkill(skill : Text) : async [Project] {
    // Public access - anyone can filter projects
    projects.values().toArray().filter(
      func(p) {
        p.requiredSkills.values().any(func(s) { s == skill });
      }
    );
  };

  // Bid Management
  public shared ({ caller }) func submitBid(projectId : Nat, amount : Nat, deliveryTimeline : Text, coverLetter : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit bids");
    };

    // Verify caller is a freelancer
    switch (userRoles.get(caller)) {
      case (null) { Runtime.trap("User role not set. Please set your role first.") };
      case (?role) {
        if (role != #freelancer) {
          Runtime.trap("Only freelancers can submit bids");
        };
      };
    };

    // Verify project exists
    switch (projects.get(projectId)) {
      case (null) { Runtime.trap("Project does not exist") };
      case (?project) {
        // Prevent project owner from bidding on their own project
        if (project.owner == caller) {
          Runtime.trap("Project owner cannot bid on their own project");
        };
      };
    };

    let bid : Bid = {
      projectId;
      freelancer = caller;
      amount;
      deliveryTimeline;
      coverLetter;
    };

    let existingBids = switch (bids.get(projectId)) {
      case (null) { List.empty<Bid>() };
      case (?bidList) { bidList };
    };

    existingBids.add(bid);
    bids.add(projectId, existingBids);
  };

  public query ({ caller }) func getBidsByProject(projectId : Nat) : async [Bid] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view bids");
    };

    // Only project owner can view all bids
    switch (projects.get(projectId)) {
      case (null) { Runtime.trap("Project does not exist") };
      case (?project) {
        if (project.owner != caller and not (AccessControl.isAdmin(accessControlState, caller))) {
          Runtime.trap("Unauthorized: Only project owner can view bids");
        };
      };
    };

    switch (bids.get(projectId)) {
      case (null) { [] };
      case (?bidList) { bidList.toArray().sort() };
    };
  };

  public query ({ caller }) func getBidsByProjectSortedByAmount(projectId : Nat) : async [Bid] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view bids");
    };

    // Only project owner can view all bids
    switch (projects.get(projectId)) {
      case (null) { Runtime.trap("Project does not exist") };
      case (?project) {
        if (project.owner != caller and not (AccessControl.isAdmin(accessControlState, caller))) {
          Runtime.trap("Unauthorized: Only project owner can view bids");
        };
      };
    };

    switch (bids.get(projectId)) {
      case (null) { [] };
      case (?bidList) { bidList.toArray().sort(Bid.compareByAmount) };
    };
  };

  // Messaging
  public shared ({ caller }) func sendMessage(projectId : Nat, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can send messages");
    };

    // Validate project existence
    switch (projects.get(projectId)) {
      case (null) { Runtime.trap("Project does not exist") };
      case (?_) {};
    };

    // Only project participants can send messages
    if (not (isProjectParticipant(caller, projectId)) and not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only project participants can send messages");
    };

    let message : Message = {
      sender = caller;
      content;
      timestamp = Time.now();
    };

    let existingMessages = switch (messages.get(projectId)) {
      case (null) { List.empty<Message>() };
      case (?msgList) { msgList };
    };

    existingMessages.add(message);
    messages.add(projectId, existingMessages);
  };

  public query ({ caller }) func getMessages(projectId : Nat) : async [Message] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view messages");
    };

    // Only project participants can view messages
    if (not (isProjectParticipant(caller, projectId)) and not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only project participants can view messages");
    };

    switch (messages.get(projectId)) {
      case (null) { [] };
      case (?msgList) { msgList.toArray() };
    };
  };

  // Reviews
  public shared ({ caller }) func submitReview(reviewee : Principal, rating : Nat, comment : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit reviews");
    };

    if (rating < 1 or rating > 5) {
      Runtime.trap("Rating must be between 1 and 5");
    };

    if (caller == reviewee) {
      Runtime.trap("Cannot review yourself");
    };

    let reviewId = nextReviewId;
    let review : Review = {
      reviewer = caller;
      reviewee;
      rating;
      comment;
      reviewId;
    };

    let reviewList = switch (reviews.get(reviewee.toText())) {
      case (null) { List.empty<Review>() };
      case (?rList) { rList };
    };
    reviewList.add(review);
    reviews.add(reviewee.toText(), reviewList);
    nextReviewId += 1;
    reviewId;
  };

  public query ({ caller }) func getReviews(reviewee : Principal) : async [Review] {
    // Public access - anyone can view reviews
    switch (reviews.get(reviewee.toText())) {
      case (null) { [] };
      case (?rList) { rList.toArray().sort() };
    };
  };

  public query ({ caller }) func getReviewsByRevieweeSortedByRating(reviewee : Principal) : async [Review] {
    // Public access - anyone can view reviews
    switch (reviews.get(reviewee.toText())) {
      case (null) { [] };
      case (?rList) { rList.toArray().sort(Review.compareByRating) };
    };
  };

  // Freelancer Profile Management
  public shared ({ caller }) func saveCallerUserProfile(profile : FreelancerProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    profiles.add(caller, profile);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?FreelancerProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    profiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?FreelancerProfile {
    // Public access - anyone can view freelancer profiles
    profiles.get(user);
  };
};
