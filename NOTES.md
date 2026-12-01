## New terms

- JWT: a signed pass the server gives at login; sent with every request to prove who you are
- Strategy: Passport's word for one way of logging in
- Callback URL: where GitHub sends the user back after they click Authorize

## Trip-ups

- `next is not defined`: next() was outside the save hook. Fixed by using an async hook with no next.
