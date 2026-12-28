import { BlogEditor } from "@/components/admin/BlogEditor";

export default function NewBlogPostPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#202124] mb-4">New post</h1>
      <BlogEditor />
    </div>
  );
}
