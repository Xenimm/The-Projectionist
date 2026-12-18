THE PROJECTIONIST - website files
=================================

What's in this folder
  index.html   the game page
  core.js      the guessing engine
  movies.json  the 10,000 movies (from IMDb's public data)

Keep all three files together in the same folder.

Put it online in about 2 minutes (Netlify, free)
  1. Unzip this folder.
  2. Go to https://app.netlify.com/drop and sign up (free).
  3. Drag the unzipped folder onto the page.
  4. You get a live link like random-name.netlify.app right away.
  5. To use your own domain: Site configuration > Domain management >
     Add a domain. You can buy one there, or connect one you bought
     elsewhere (Namecheap, Cloudflare, Porkbun...) by following the
     DNS steps it shows you.

Other free hosts that work the same way
  Cloudflare Pages (pages.cloudflare.com) - "Upload assets"
  GitHub Pages (pages.github.com) - put the files in a repository

Testing on your own computer
  Double-clicking index.html won't load the movie list, because
  browsers block that for local files. Run a tiny local server in
  this folder instead, for example:  python3 -m http.server
  then open http://localhost:8000

Note on the movie data
  IMDb lets people use its datasets for personal, non-commercial use.
  A free fan game fits that; ads or paid features would need a
  license from IMDb.
