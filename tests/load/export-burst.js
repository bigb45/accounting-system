import http from "k6/http";
import encoding from "k6/encoding";
import { check, sleep } from "k6";

const baseUrl = __ENV.BASE_URL || "http://127.0.0.1:3000";
const username = __ENV.BASIC_AUTH_USERNAME || "admin";
const password = __ENV.BASIC_AUTH_PASSWORD;

export const options = {
  vus: Number(__ENV.VUS || 10),
  duration: __ENV.DURATION || "2m",
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<5000"],
  },
};

function params() {
  if (!password) {
    return {};
  }

  return {
    headers: {
      Authorization: `Basic ${encoding.b64encode(`${username}:${password}`)}`,
    },
  };
}

export default function () {
  const month = __ENV.MONTH || "2026-06";

  for (const path of ["/api/export/customers", `/api/export/invoices?month=${month}`]) {
    const response = http.get(`${baseUrl}${path}`, params());
    check(response, {
      [`${path} status is 200`]: (res) => res.status === 200,
      [`${path} returns csv`]: (res) => String(res.headers["Content-Type"]).includes("text/csv"),
    });
  }

  sleep(1);
}
