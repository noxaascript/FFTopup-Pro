export default function Privacy() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <h1 className="text-3xl font-bold text-white mb-8">Privacy Policy</h1>
      
      <div className="prose prose-invert max-w-none space-y-6 text-muted-foreground">
        <p>Last updated: {new Date().toLocaleDateString()}</p>
        
        <h2 className="text-xl font-bold text-white">1. Information We Collect</h2>
        <p>We collect information you provide directly to us, such as your email address, username, and Player UID when you create an account or make a purchase.</p>
        
        <h2 className="text-xl font-bold text-white">2. How We Use Your Information</h2>
        <p>We use the information we collect to process transactions, send you technical notices, updates, security alerts, and support and administrative messages.</p>
        
        <h2 className="text-xl font-bold text-white">3. Information Sharing</h2>
        <p>We do not share your personal information with third parties except as necessary to process your transactions (e.g., payment gateways) or as required by law.</p>
        
        <h2 className="text-xl font-bold text-white">4. Data Security</h2>
        <p>We take reasonable measures to help protect information about you from loss, theft, misuse and unauthorized access, disclosure, alteration and destruction.</p>
      </div>
    </div>
  );
}
