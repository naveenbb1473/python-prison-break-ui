from flask import Flask, send_from_directory
import os

# Render deployment looks for a WSGI application variable named "app" by default
app = Flask(__name__, static_url_path='', static_folder='.')

@app.route('/')
def home():
    # Serve the modern HTML UI we created
    return send_from_directory('.', 'index.html')

if __name__ == '__main__':
    # Render assigns an environment variable for the port to listen on.
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port)
