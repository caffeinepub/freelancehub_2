import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface Bid {
    coverLetter: string;
    projectId: bigint;
    deliveryTimeline: string;
    amount: bigint;
    freelancer: Principal;
}
export interface FreelancerProfile {
    portfolio: Array<string>;
    hourlyRate: bigint;
    summary: string;
    pastProjects: Array<string>;
    skills: Array<string>;
}
export interface Message {
    content: string;
    sender: Principal;
    timestamp: Time;
}
export interface Project {
    id: bigint;
    title: string;
    owner: Principal;
    description: string;
    deadline: Time;
    requiredSkills: Array<string>;
    budgetRange: [bigint, bigint];
}
export interface Review {
    comment: string;
    rating: bigint;
    reviewId: bigint;
    reviewee: Principal;
    reviewer: Principal;
}
export enum UserRole {
    client = "client",
    freelancer = "freelancer"
}
export enum UserRole__1 {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole__1): Promise<void>;
    createProject(title: string, description: string, budgetRange: [bigint, bigint], requiredSkills: Array<string>, deadline: Time): Promise<bigint>;
    getAllProjects(): Promise<Array<Project>>;
    getBidsByProject(projectId: bigint): Promise<Array<Bid>>;
    getBidsByProjectSortedByAmount(projectId: bigint): Promise<Array<Bid>>;
    getCallerUserProfile(): Promise<FreelancerProfile | null>;
    getCallerUserRole(): Promise<UserRole__1>;
    getMessages(projectId: bigint): Promise<Array<Message>>;
    getProjectsBySkill(skill: string): Promise<Array<Project>>;
    getReviews(reviewee: Principal): Promise<Array<Review>>;
    getReviewsByRevieweeSortedByRating(reviewee: Principal): Promise<Array<Review>>;
    getUserProfile(user: Principal): Promise<FreelancerProfile | null>;
    getUserRole(): Promise<UserRole | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: FreelancerProfile): Promise<void>;
    sendMessage(projectId: bigint, content: string): Promise<void>;
    setUserRole(role: UserRole): Promise<void>;
    submitBid(projectId: bigint, amount: bigint, deliveryTimeline: string, coverLetter: string): Promise<void>;
    submitReview(reviewee: Principal, rating: bigint, comment: string): Promise<bigint>;
}
