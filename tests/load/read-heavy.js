import http from "k6/http";
import encoding from "k6/encoding";
import { check, sleep } from "k6";

const baseUrl = __ENV.BASE_URL || "http://127.0.0.1:3000";
const username = __ENV.BASIC_AUTH_USERNAME || "admin";
const password = __ENV.BASIC_AUTH_PASSWORD;

export const options = {
  vus: Number(__ENV.VUS || 50),
  duration: __ENV.DURATION || "2m",
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<2000"],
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
  for (const path of ["/", "/customers", "/invoices", "/subscriptions", "/services"]) {
    const response = http.get(`${baseUrl}${path}`, params());
    check(response, {
      [`${path} status is 200`]: (res) => res.status === 200,
    });
  }

  sleep(1);
}
