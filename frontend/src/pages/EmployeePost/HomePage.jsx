import SideBarLeft from "./SideBarLeft";
import PostCard from "./PostCard";
import SideBarRight from "./SideBarRight";
import axios from "axios";
import { useEffect, useState } from "react";
import axiosInstance from "../../components/ui/reusable/axiosInstance";

const HomePage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await axios.get("http://localhost:9000/api/v1/posts", {
          withCredentials: true,
        });
        setPosts(response.data);
      } catch (error) {
        console.error("Error fetching posts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);
  useEffect(() => {
    console.log(posts);
  }, [posts]);

  return (
    <div className="h-screen flex justify-center p-6 bg-gray-900 overflow-x-auto">
      <div className="flex gap-6 max-w-7xl w-full">
        <div className="hidden lg:block max-w-[2200px]">
          {/* <SideBarLeft /> */}
        </div>
        <main className="flex-1 flex flex-col gap-4">
          {loading ? (
            <p>Loading....</p>
          ) : posts.length === 0 ? (
            <p>No posts found.</p>
          ) : (
            posts?.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onDelete={(deleteId) =>
                  setPosts((prevPosts) =>
                    prevPosts.filter((p) => p._id !== deleteId)
                  )
                }
              />
            ))
          )}
        </main>
        <div className="hidden xl:block max-w-[220px]">
          {/* <SideBarRight /> */}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
