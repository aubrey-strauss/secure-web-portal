const passport = require("passport");
const GitHubStrategy = require("passport-github2").Strategy;
const { User } = require("../models");

passport.use(
  new GitHubStrategy(
    {
      //OAuth App's ID, secret and callback from .env. scope asks GitHub for permission to see user's email
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: process.env.GITHUB_CALLBACK_URL,
      scope: ["user:email"],
    },
    async (accessToken, refreshToken, profile, done) => {
      // done = how we tell Passport the result
      try {
        let user = await User.findOne({ githubId: profile.id });
        if (user) return done(null, user);

        const email = profile.emails?.[0]?.value?.toLowerCase();
        if (!email) return done(null, false);
        // Already registered locally with that email? Link GitHub to that same account (email is the link)
        user = await User.findOne({ email });
        if (user) {
          user.githubId = profile.id;
          await user.save();
          return done(null, user);
        }
        // Brand new? Create with no password (User model allows creation when there's a githubId)
        user = await User.create({
          githubId: profile.id,
          username: profile.username,
          email,
        });
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    },
  ),
);

module.exports = passport;
