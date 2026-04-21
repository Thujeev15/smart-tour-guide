#!/bin/bash
BASE="http://localhost:8081/api"
PASS=0
FAIL=0

test_api() {
  local method=$1
  local url=$2
  local data=$3
  local expected=$4
  
  if [ -z "$data" ]; then
    code=$(curl -s -o /tmp/api_response.json -w '%{http_code}' -X "$method" "$url")
  else
    code=$(curl -s -o /tmp/api_response.json -w '%{http_code}' -X "$method" "$url" -H "Content-Type: application/json" -d "$data")
  fi
  
  if [ "$code" = "$expected" ]; then
    echo "PASS [$code] $method $url"
    PASS=$((PASS+1))
  else
    echo "FAIL [$code expected:$expected] $method $url"
    cat /tmp/api_response.json 2>/dev/null | head -1
    echo ""
    FAIL=$((FAIL+1))
  fi
}

echo "=============================="
echo "  SMART TOUR API TEST SUITE"
echo "=============================="

echo ""
echo "--- PACKAGES ---"
test_api GET "$BASE/packages" "" 200
test_api GET "$BASE/packages/all" "" 200
test_api GET "$BASE/packages/1" "" 200
test_api GET "$BASE/packages/search?destination=Galle" "" 200

echo ""
echo "--- GUIDES ---"
test_api GET "$BASE/guides" "" 200
test_api GET "$BASE/guides/available" "" 200
test_api GET "$BASE/guides/1" "" 200
test_api GET "$BASE/guides/search?specialization=Wildlife" "" 200

echo ""
echo "--- BOOKINGS ---"
test_api GET "$BASE/bookings" "" 200
test_api GET "$BASE/bookings/1" "" 200
test_api GET "$BASE/bookings/email/john@example.com" "" 200
test_api GET "$BASE/bookings/status/CONFIRMED" "" 200

echo ""
echo "--- PAYMENTS ---"
test_api GET "$BASE/payments" "" 200
test_api GET "$BASE/payments/1" "" 200

echo ""
echo "--- REVIEWS ---"
test_api GET "$BASE/reviews" "" 200
test_api GET "$BASE/reviews/approved" "" 200
test_api GET "$BASE/reviews/count" "" 200
test_api GET "$BASE/reviews/email/john@example.com" "" 200

echo ""
echo "--- COMPLAINTS ---"
test_api GET "$BASE/complaints" "" 200
test_api GET "$BASE/complaints/average-rating" "" 200

echo ""
echo "--- ADMIN DASHBOARD ---"
test_api GET "$BASE/admin/stats" "" 200
test_api GET "$BASE/admin/guide-orders" "" 200

echo ""
echo "--- ADMIN AUTH ---"
test_api POST "$BASE/admin-auth/login" '{"email":"admin@smarttour.lk","password":"admin123"}' 200
test_api GET "$BASE/admin-auth/customers" "" 200
test_api GET "$BASE/admin-auth/admins" "" 200

echo ""
echo "--- CUSTOMER AUTH ---"
test_api POST "$BASE/customers/login" '{"email":"newuser123@example.com","password":"test123"}' 200
test_api POST "$BASE/customers/register" '{"fullName":"TestAPI","email":"testapi_'$RANDOM'@test.com","password":"test123456","phone":"1234567890","country":"SL"}' 200

echo ""
echo "--- GUIDE AUTH ---"
test_api POST "$BASE/guide-auth/login" '{"email":"afzal@smarttour.lk","password":"guide123"}' 200
test_api GET "$BASE/guide-auth/bookings/1" "" 200

echo ""
echo "--- CHATBOT ---"
test_api POST "$BASE/chatbot" '{"message":"hello"}' 200

echo ""
echo "--- PDF ---"
test_api GET "$BASE/pdf/booking/1" "" 200
test_api GET "$BASE/pdf/payment/1" "" 200

echo ""
echo "--- GUIDE AUTH ADDITIONAL ---"
test_api PATCH "$BASE/guide-auth/availability/1" "" 200
test_api PATCH "$BASE/guide-auth/availability/1" "" 200

echo ""
echo "=============================="
echo "  RESULTS: $PASS passed, $FAIL failed"
echo "=============================="
