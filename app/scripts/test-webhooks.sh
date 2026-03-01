#!/bin/bash
# Test Stripe Webhooks
# 
# This script tests the Stripe webhook integration using Stripe CLI
#
# Prerequisites:
# - Stripe CLI installed: brew install stripe/stripe-cli/stripe
# - Logged in: stripe login
# - Dev server running: npm run dev
# - Environment variables set in .env.local

set -e

echo "🧪 Testing Stripe Webhooks"
echo "=========================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Stripe CLI is installed
if ! command -v stripe &> /dev/null; then
    echo -e "${RED}❌ Stripe CLI not installed${NC}"
    echo "Install: brew install stripe/stripe-cli/stripe"
    exit 1
fi

echo -e "${GREEN}✅ Stripe CLI installed${NC}"

# Check if logged in
if ! stripe config --list &> /dev/null; then
    echo -e "${YELLOW}⚠️  Not logged into Stripe CLI${NC}"
    echo "Run: stripe login"
    exit 1
fi

echo -e "${GREEN}✅ Logged into Stripe${NC}"

# Check if dev server is running
if ! curl -s http://localhost:3000 > /dev/null; then
    echo -e "${RED}❌ Dev server not running${NC}"
    echo "Start server: npm run dev"
    exit 1
fi

echo -e "${GREEN}✅ Dev server running${NC}"
echo ""

# Get webhook secret from forwarding
echo "📡 Starting webhook forwarding..."
echo "This will forward Stripe webhooks to localhost:3000"
echo ""
echo -e "${YELLOW}Copy the webhook signing secret (whsec_...) to .env.local:${NC}"
echo "STRIPE_WEBHOOK_SECRET=whsec_xxxxx"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop forwarding${NC}"
echo ""

# Forward webhooks
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Note: The following tests would run if we had a way to trigger events programmatically
# For now, user can trigger events manually in another terminal:
#
# stripe trigger customer.subscription.created
# stripe trigger customer.subscription.updated
# stripe trigger customer.subscription.deleted
# stripe trigger invoice.payment_failed
