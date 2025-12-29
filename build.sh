#!/bin/bash
# Minifier CSS
curl -X POST -s --data-urlencode 'input@style.css' https://cssminifier.com/raw > style.min.css

# Minifier JS
curl -X POST -s --data-urlencode 'input@script.js' https://javascript-minifier.com/raw > script.min.js
curl -X POST -s --data-urlencode 'input@product.js' https://javascript-minifier.com/raw > product.min.js