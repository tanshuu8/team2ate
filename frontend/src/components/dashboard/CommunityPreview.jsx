const CommunityPreview = () => {
  const posts = [
    "Looking for hackathon teammates",
    "Need DSA partner",
  ];

  return (
    <div className="bg-white rounded-[20px] p-6 border border-gray-200">

      <h3 className="font-bold text-[#0F172A] mb-4">
        Collaboration Requests
      </h3>

      <div className="flex flex-col gap-3">
        {posts.map((p, i) => (
          <div key={i} className="p-3 bg-[#F9FAFB] rounded-[12px] text-sm">
            {p}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CommunityPreview;