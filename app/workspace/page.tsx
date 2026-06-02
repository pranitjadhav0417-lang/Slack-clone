"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useUser, UserButton } from "@clerk/nextjs";
import { Trash2, Pencil } from "lucide-react";

export default function WorkspacePage() {
  const { user } = useUser();

  const [message, setMessage] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);

  const messages = useQuery(api.messages.list);

  const sendMessage = useMutation(api.messages.send);

  const deleteMessage = useMutation(api.messages.remove);

  const updateMessage = useMutation(api.messages.update);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  const handleSend = async () => {
    if (!message.trim()) return;

    await sendMessage({
      body: message,
      user:
        user?.fullName ||
        user?.username ||
        user?.primaryEmailAddress?.emailAddress ||
        "Unknown User",
      image: user?.imageUrl,
    });

    setMessage("");
  };

  return (
    <div className="h-screen bg-[#1A1D21] text-white flex">

      {/* Sidebar */}
      <div className="w-[280px] bg-[#19171D] border-r border-white/10 p-5">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            SyncSpace
          </h1>

          <UserButton />
        </div>

        <div className="mt-8">
          <h2 className="text-sm uppercase text-gray-400 mb-3">
            Channels
          </h2>

          <div className="space-y-2">
            <div className="bg-[#6D2D6E] px-3 py-2 rounded-lg">
              # general
            </div>

            <div className="hover:bg-white/5 px-3 py-2 rounded-lg cursor-pointer">
              # design
            </div>

            <div className="hover:bg-white/5 px-3 py-2 rounded-lg cursor-pointer">
              # development
            </div>
          </div>
        </div>
      </div>

      {/* Main Chat */}
      <div className="flex-1 flex flex-col">

        {/* Top Bar */}
        <div className="h-[80px] border-b  border-white/10 flex items-center px-6">
          <h1 className="text-2xl font-bold">
            # general
          </h1>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">

          {messages?.map((msg) => (
            <div
              key={msg._id}
              className="group bg-white/5 p-4 rounded-xl max-w-xl relative"
            >
              <div className="flex items-start gap-3">

                <img
                  src={
                    msg.image ||
                    "https://ui-avatars.com/api/?name=User&background=6D2D6E&color=fff"
                  }
                  alt="avatar"
                  className="w-10 h-10 rounded-full"
                />

                <div>
                  <div className="flex items-center gap-3">
                    <p className="font-semibold">
                      {msg.user}
                    </p>

                    <span className="text-xs text-gray-400">
                      {msg.createdAt
                        ? new Date(msg.createdAt).toLocaleTimeString()
                        : "Now"}
                    </span>
                  </div>

                  {editingId === msg._id ? (
                    <div className="mt-2 flex gap-2">
                      <input
                        value={editingText}
                        onChange={(e) =>
                          setEditingText(e.target.value)
                        }
                        className="bg-[#2A2D35] px-3 py-2 rounded-lg outline-none"
                      />

                      <button
                        onClick={async () => {
                          await updateMessage({
                            id: msg._id,
                            body: editingText,
                          });

                          setEditingId(null);
                        }}
                        className="bg-[#6D2D6E] px-3 rounded-lg"
                      >
                        Save
                      </button>
                    </div>
                  ) : (
                    <p className="text-gray-300 mt-1">
                      {msg.body}
                    </p>
                  )}
                </div>
              </div>

              {/* Edit Button */}
              <button
                onClick={() => {
                  setEditingId(msg._id);
                  setEditingText(msg.body);
                }}
                className="absolute top-3 right-10 opacity-0 group-hover:opacity-100 transition"
              >
                <Pencil size={16} />
              </button>

              {/* Delete Button */}
              <button
                onClick={() => deleteMessage({ id: msg._id })}
                className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-5 border-t border-white/10 flex gap-3">
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSend();
              }
            }}
            placeholder="Type a message..."
            className="flex-1 bg-[#2A2D35] rounded-xl px-4 py-4 outline-none"
          />

          <button
            onClick={handleSend}
            className="bg-[#6D2D6E] px-6 rounded-xl hover:bg-[#7D3E7F]"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}