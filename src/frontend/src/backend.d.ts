import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type UserId = Principal;
export type CommentId = bigint;
export type Time = bigint;
export interface Comment {
    id: CommentId;
    content: string;
    author: UserId;
    timestamp: Time;
    postId: PostId;
}
export type PostId = bigint;
export interface Post {
    id: PostId;
    content: string;
    link?: string;
    author: UserId;
    timestamp: Time;
    image?: ExternalBlob;
}
export interface UserProfile {
    bio: string;
    username: string;
    avatar?: ExternalBlob;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addComment(postId: PostId, content: string): Promise<CommentId>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createOrUpdateProfile(username: string, bio: string, avatar: ExternalBlob | null): Promise<void>;
    createPost(content: string, link: string | null, image: ExternalBlob | null): Promise<PostId>;
    deletePost(postId: PostId): Promise<void>;
    getAllPosts(): Promise<Array<Post>>;
    getCallerProfile(): Promise<UserProfile | null>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFeed(): Promise<Array<Post>>;
    getPost(postId: PostId): Promise<Post | null>;
    getPostComments(postId: PostId): Promise<Array<Comment>>;
    getPostLikes(postId: PostId): Promise<Array<UserId>>;
    getProfile(userId: UserId): Promise<UserProfile | null>;
    getUserFeed(userId: UserId): Promise<Array<Post>>;
    getUserPosts(userId: UserId): Promise<Array<Post>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    toggleLike(postId: PostId): Promise<void>;
    updatePost(postId: PostId, content: string, link: string | null, image: ExternalBlob | null): Promise<void>;
}
