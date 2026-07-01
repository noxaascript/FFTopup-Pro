export default function About() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <h1 className="text-4xl font-bold text-white mb-8 text-center">About FFTopup Pro</h1>
      
      <div className="prose prose-invert max-w-none">
        <p className="text-xl text-muted-foreground leading-relaxed mb-8 text-center">
          We are the leading platform for instant, secure, and reliable Free Fire diamond top-ups globally.
        </p>

        <div className="bg-card border border-border p-8 rounded-xl mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Our Mission</h2>
          <p className="text-muted-foreground mb-4">
            To provide gamers with the fastest and most secure way to enhance their gaming experience. We believe that getting your in-game currency shouldn't be a hassle, which is why we've built a platform that delivers in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="text-xl font-bold text-white mb-3">Trust & Security</h3>
            <p className="text-muted-foreground">
              We partner directly with official payment gateways to ensure your transactions are 100% secure. Your data and account safety is our top priority.
            </p>
          </div>
          <div>
            <h3 className="text-xl font-bold text-white mb-3">24/7 Support</h3>
            <p className="text-muted-foreground">
              Our dedicated support team is available around the clock to assist you with any issues. We don't sleep so you can keep playing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
