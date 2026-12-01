## New terms

- JWT: a signed pass the server gives at login; sent with every request to prove who you are

## Trip-ups

- `next is not defined`: next() was outside the save hook. Fixed by using an async hook with no next.
