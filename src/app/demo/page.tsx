'use client';

import React, { useEffect, useState, FormEvent } from "react";
import { useSession, signIn } from "next-auth/react";

interface User { id: number; name: string | null; email: string; }
interface Post { id: number; title: string; content: string | null; author: User; }

export default function DemoPage() {
  const { data: session, status } = useSession();
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [authorId, setAuthorId] = useState<number | null>(null);

  useEffect(() => {
    if (!session) return; // only fetch if authenticated

    async function fetchData() {
      try {
        const [usersRes, postsRes] = await Promise.all([
          fetch('/api/users'),
          fetch('/api/posts')
        ]);

        const usersData: User[] = await usersRes.json();
        const postsData: Post[] = await postsRes.json();

        setUsers(usersData);
        setPosts(postsData);
        if (usersData.length > 0) setAuthorId(usersData[0].id); // default author
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [session]);

  if (status === "loading") return <p>Loading session...</p>;

  if (!session) return (
    <div className="p-8">
      <p>You must be signed in to view this page.</p>
      <button onClick={() => signIn()} className="mt-2 bg-blue-500 text-white p-2">
        Sign In
      </button>
    </div>
  );

  if (loading) return <p>Loading data...</p>;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!authorId) return;

    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content, authorId })
      });

      const newPost: Post = await res.json();
      setPosts([newPost, ...posts]); // add new post to the list
      setTitle("");
      setContent("");
    } catch (error) {
      console.error("Failed to create post:", error);
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">Users</h1>
      <ul className="mb-8">
        {Array.isArray(users) && users.length > 0 ? (
          users.map(user => (
            <li key={user.id}>
              {user.name ?? "(No Name)"} - {user.email}
            </li>
          ))
        ) : (
          <li>No users found</li>
        )}
      </ul>

      <h1 className="text-2xl font-bold mb-4">Posts</h1>

      <form onSubmit={handleSubmit} className="mb-6">
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
          className="border p-2 mr-2"
        />
        <input
          type="text"
          placeholder="Content"
          value={content}
          onChange={e => setContent(e.target.value)}
          className="border p-2 mr-2"
        />
        <select
          value={authorId ?? ""}
          onChange={e => setAuthorId(Number(e.target.value))}
          className="border p-2 mr-2"
        >
          {users.map(user => (
            <option key={user.id} value={user.id}>
              {user.name ?? "(No Name)"}
            </option>
          ))}
        </select>
        <button type="submit" className="bg-blue-500 text-white p-2">Add Post</button>
      </form>

      <ul>
        {Array.isArray(posts) && posts.length > 0 ? (
          posts.map(post => (
            <li key={post.id}>
              <strong>{post.title}</strong> by {post.author.name ?? "(No Name)"}<br />
              {post.content}
            </li>
          ))
        ) : (
          <li>No posts found</li>
        )}
      </ul>
    </div>
  );
}