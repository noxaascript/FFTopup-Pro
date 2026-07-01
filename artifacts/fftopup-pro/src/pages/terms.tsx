export default function Terms() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <h1 className="text-3xl font-bold text-white mb-8">Terms of Service</h1>
      
      <div className="prose prose-invert max-w-none space-y-6 text-muted-foreground">
        <p>Last updated: {new Date().toLocaleDateString()}</p>
        
        <h2 className="text-xl font-bold text-white">1. Acceptance of Terms</h2>
        <p>By accessing or using FFTopup Pro, you agree to be bound by these Terms of Service.</p>
        
        <h2 className="text-xl font-bold text-white">2. Purchases and Refunds</h2>
        <p>All sales are final. We do not offer refunds once a top-up transaction has been successfully processed and delivered to the provided Player UID.</p>
        
        <h2 className="text-xl font-bold text-white">3. User Responsibilities</h2>
        <p>You are responsible for ensuring the accuracy of the Player UID provided. We are not liable for top-ups sent to the wrong account due to user error.</p>
        
        <h2 className="text-xl font-bold text-white">4. Account Termination</h2>
        <p>We reserve the right to terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.</p>
      </div>
    </div>
  );
}
