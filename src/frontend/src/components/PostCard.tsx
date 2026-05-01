import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  Edit,
  ExternalLink,
  Heart,
  MessageCircle,
  MoreVertical,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { Post } from "../backend";
import { ExternalBlob } from "../backend";
import {
  useDeletePost,
  useGetPostLikes,
  useGetUserProfile,
  useToggleLike,
  useUpdatePost,
} from "../hooks/useQueries";
import CommentSection from "./CommentSection";

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const { identity } = useInternetIdentity();
  const { data: authorProfile } = useGetUserProfile(post.author);
  const { data: likes = [] } = useGetPostLikes(post.id);
  const toggleLike = useToggleLike();
  const deletePost = useDeletePost();
  const updatePost = useUpdatePost();

  const [showComments, setShowComments] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editLink, setEditLink] = useState(post.link || "");
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editImagePreview, setEditImagePreview] = useState<string>("");
  const [keepExistingImage, setKeepExistingImage] = useState(true);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const isAuthor =
    identity?.getPrincipal().toString() === post.author.toString();
  const isLiked = likes.some(
    (userId) => userId.toString() === identity?.getPrincipal().toString(),
  );

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatTimestamp = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1000000);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const handleLike = async () => {
    try {
      await toggleLike.mutateAsync(post.id);
    } catch (error) {
      console.error("Error toggling like:", error);
      toast.error("Failed to update like");
    }
  };

  const handleDelete = async () => {
    try {
      await deletePost.mutateAsync(post.id);
      toast.success("Post deleted successfully");
      setShowDeleteDialog(false);
    } catch (error) {
      console.error("Error deleting post:", error);
      toast.error("Failed to delete post");
    }
  };

  const handleEditImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }
      setEditImageFile(file);
      setKeepExistingImage(false);
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveEditImage = () => {
    setEditImageFile(null);
    setEditImagePreview("");
    setKeepExistingImage(false);
  };

  const handleUpdate = async () => {
    if (!editContent.trim()) {
      toast.error("Content cannot be empty");
      return;
    }

    try {
      let imageBlob: ExternalBlob | null = null;

      if (editImageFile) {
        const arrayBuffer = await editImageFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        imageBlob = ExternalBlob.fromBytes(uint8Array);
      } else if (keepExistingImage && post.image) {
        imageBlob = post.image;
      }

      await updatePost.mutateAsync({
        postId: post.id,
        content: editContent.trim(),
        link: editLink.trim() || null,
        image: imageBlob,
      });
      setIsEditing(false);
      setEditImageFile(null);
      setEditImagePreview("");
      setKeepExistingImage(true);
      toast.success("Post updated successfully");
    } catch (error) {
      console.error("Error updating post:", error);
      toast.error("Failed to update post");
    }
  };

  const handleStartEdit = () => {
    setIsEditing(true);
    setEditContent(post.content);
    setEditLink(post.link || "");
    setKeepExistingImage(!!post.image);
    setEditImageFile(null);
    setEditImagePreview("");
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditContent(post.content);
    setEditLink(post.link || "");
    setEditImageFile(null);
    setEditImagePreview("");
    setKeepExistingImage(true);
  };

  const avatarUrl =
    authorProfile?.avatar?.getDirectURL() ||
    "/assets/generated/default-avatar.dim_200x200.png";

  return (
    <>
      <Card className="shadow-sm hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage
                  src={avatarUrl}
                  alt={authorProfile?.username || "User"}
                />
                <AvatarFallback>
                  {authorProfile ? getInitials(authorProfile.username) : "?"}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold text-sm">
                  {authorProfile?.username || "Unknown User"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatTimestamp(post.timestamp)}
                </p>
              </div>
            </div>
            {isAuthor && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleStartEdit}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setShowDeleteDialog(true)}
                    className="text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </CardHeader>

        <CardContent className="pb-3">
          {isEditing ? (
            <div className="space-y-3">
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={4}
                className="resize-none"
              />
              <Input
                type="url"
                placeholder="Link (optional)"
                value={editLink}
                onChange={(e) => setEditLink(e.target.value)}
              />
              <div className="space-y-2">
                <Label>Image</Label>
                {editImagePreview ? (
                  <div className="relative">
                    <img
                      src={editImagePreview}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded-md border"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={handleRemoveEditImage}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : keepExistingImage && post.image ? (
                  <div className="relative">
                    <img
                      src={post.image.getDirectURL()}
                      alt="Current"
                      className="w-full h-48 object-cover rounded-md border"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={handleRemoveEditImage}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Label htmlFor="edit-image" className="cursor-pointer">
                    <div className="flex items-center justify-center gap-2 rounded-md border border-dashed border-input bg-background px-4 py-8 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors">
                      <Upload className="h-5 w-5" />
                      Upload Image
                    </div>
                    <Input
                      id="edit-image"
                      type="file"
                      accept="image/*"
                      onChange={handleEditImageChange}
                      className="hidden"
                    />
                  </Label>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleUpdate}
                  disabled={updatePost.isPending}
                  size="sm"
                >
                  {updatePost.isPending ? "Saving..." : "Save"}
                </Button>
                <Button onClick={handleCancelEdit} variant="outline" size="sm">
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm whitespace-pre-wrap break-words">
                {post.content}
              </p>
              {post.link && (
                <a
                  href={post.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1 text-sm text-primary hover:underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  {post.link}
                </a>
              )}
              {post.image && (
                <div className="mt-3">
                  <img
                    src={post.image.getDirectURL()}
                    alt="Post content"
                    className="w-full rounded-md border object-cover max-h-96"
                  />
                </div>
              )}
            </>
          )}
        </CardContent>

        <CardFooter className="flex items-center gap-4 pt-3 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLike}
            disabled={toggleLike.isPending}
            className={isLiked ? "text-red-500" : ""}
          >
            <Heart
              className={`h-4 w-4 mr-1 ${isLiked ? "fill-red-500" : ""}`}
            />
            {likes.length}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowComments(!showComments)}
          >
            <MessageCircle className="h-4 w-4 mr-1" />
            Comments
          </Button>
        </CardFooter>

        {showComments && <CommentSection postId={post.id} />}
      </Card>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Post</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this post? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
