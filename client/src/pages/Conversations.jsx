import { useState, useEffect } from 'react';

function Conversations({ token }) {
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(fetchConversations, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedId) fetchMessages(selectedId);
  }, [selectedId]);

  const fetchConversations = async () => {
    const res = await fetch('/api/conversations', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) setConversations(await res.json());
  };

  const fetchMessages = async (id) => {
    const res = await fetch(`/api/conversations/${id}/messages`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) setMessages(await res.json());
  };

  return (
    <div className="flex gap-4 h-[calc(100vh-120px)]">
      <div className="w-1/3 bg-white rounded-xl shadow overflow-y-auto">
        <div className="p-4 border-b">
          <h2 className="font-semibold text-gray-700">Conversations</h2>
        </div>
        {conversations.length === 0 && (
          <p className="p-4 text-gray-400 text-sm">No conversations yet</p>
        )}
        {conversations.map((conv) => (
          <div
            key={conv.id}
            onClick={() => setSelectedId(conv.id)}
            className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition ${
              selectedId === conv.id ? 'bg-green-50 border-l-4 border-l-green-500' : ''
            }`}
          >
            <p className="font-medium text-sm">{conv.phone_number}</p>
            <p className="text-xs text-gray-400 truncate mt-1">{conv.last_message || 'No messages'}</p>
            <p className="text-xs text-gray-300 mt-1">{conv.message_count} messages</p>
          </div>
        ))}
      </div>

      <div className="flex-1 bg-white rounded-xl shadow flex flex-col">
        {!selectedId ? (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            Select a conversation
          </div>
        ) : (
          <>
            <div className="p-4 border-b">
              <h3 className="font-semibold text-gray-700">
                {conversations.find(c => c.id === selectedId)?.phone_number}
              </h3>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`max-w-[75%] p-3 rounded-xl text-sm ${
                    msg.role === 'user'
                      ? 'bg-gray-100 text-gray-800 self-start'
                      : 'bg-green-100 text-green-900 ml-auto'
                  }`}
                >
                  <p>{msg.content}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(msg.timestamp).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Conversations;
