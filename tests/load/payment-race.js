import http from "k6/http";
import encoding from "k6/encoding";
import { check } from "k6";

const baseUrl = __ENV.BASE_URL || "http://127.0.0.1:3000";
const invoiceId = __ENV.INVOICE_ID;
const qaToken = __ENV.QA_API_TOKEN;
const username = __ENV.BASIC_AUTH_USERNAME || "admin";
const password = __ENV.BASIC_AUTH_PASSWORD;

export const options = {
  vus: Number(__ENV.VUS || 20),
  iterations: Number(__ENV.ITERATIONS || 20),
  thresholds: {
    http_req_failed: ["rate<0.95"],
    http_req_duration: ["p(95)<2000"],
  },
};

function headers() {
  const headers = {
    "Content-Type": "application/json",
    "x-qa-token": qaToken,
  };

  if (password) {
    headers.Authorization = `Basic ${encoding.b64encode(`${username}:${password}`)}`;
  }

  return headers;
}

export default function () {
  if (!invoiceId || !qaToken) {
    throw new Error("INVOICE_ID and QA_API_TOKEN are required.");
  }

  const response = http.post(
    `${baseUrl}/api/qa/record-payment`,
    JSON.stringify({
      invoiceId,
      amount: Number(__ENV.PAYMENT_AMOUNT || 75),
      notes: `k6 payment race ${__VU}/${__ITER}`,
    }),
    { headers: headers() },
  );

  check(response, {
    "accepted or rejected safely": (res) => [200, 409].includes(res.status),
    "no unauthorized response": (res) => ![401, 403, 404].includes(res.status),
  });
}
