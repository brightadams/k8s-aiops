# Use official Python image
FROM python:3.10-slim

# Set work directory
WORKDIR /app

# Copy requirements and install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the rest of the code
COPY . .

# Set environment variables (override in production as needed)
ENV PYTHONUNBUFFERED=1

# Default command: run the agent continuously
CMD ["python", "main.py"]