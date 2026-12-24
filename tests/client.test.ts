import { describe, expect, it, vi } from "vitest";
import { DataSourceError, fetchOsmResources } from "@/lib/mental-health/data/client";

const OK_BODY = {
  elements: [{ type: "node", id: 1, lat: 1, lon: 2, tags: { name: "Calm Space", healthcare: "psychotherapist" } }],
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

// The client caches successes by rounded coordinates, so each test uses its own location.
describe("fetchOsmResources", () => {
  it("parses a good response", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(json(OK_BODY));
    const out = await fetchOsmResources(10, 10, 25, { fetchImpl, endpoints: ["https://a.test"] });
    expect(out.map((r) => r.name)).toEqual(["Calm Space"]);
  });

  it("POSTs the query as a form field named data", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(json(OK_BODY));
    await fetchOsmResources(11, 11, 25, { fetchImpl, endpoints: ["https://a.test"] });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://a.test");
    expect(init.method).toBe("POST");
    expect((init.body as URLSearchParams).get("data")).toContain("around:25000,11,11");
  });

  it("falls over to the next endpoint on an HTTP error", async () => {
    const fetchImpl = vi.fn().mockResolvedValueOnce(json({}, 504)).mockResolvedValueOnce(json(OK_BODY));
    const out = await fetchOsmResources(12, 12, 25, { fetchImpl, endpoints: ["https://a.test", "https://b.test"] });
    expect(out).toHaveLength(1);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("treats a 200 with a runtime-error remark as a failure", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(json({ elements: [], remark: "runtime error: Query timed out" }))
      .mockResolvedValueOnce(json(OK_BODY));
    const out = await fetchOsmResources(13, 13, 25, { fetchImpl, endpoints: ["https://a.test", "https://b.test"] });
    expect(out).toHaveLength(1);
  });

  it("throws DataSourceError, never invented data, when every endpoint fails", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error("network down"));
    await expect(
      fetchOsmResources(14, 14, 25, { fetchImpl, endpoints: ["https://a.test", "https://b.test"] })
    ).rejects.toBeInstanceOf(DataSourceError);
  });

  it("does not cache failures, but does cache successes", async () => {
    const failing = vi.fn().mockRejectedValue(new Error("down"));
    await expect(fetchOsmResources(15, 15, 25, { fetchImpl: failing, endpoints: ["https://a.test"] })).rejects.toThrow();

    const working = vi.fn().mockResolvedValue(json(OK_BODY));
    await fetchOsmResources(15, 15, 25, { fetchImpl: working, endpoints: ["https://a.test"] });
    await fetchOsmResources(15, 15, 25, { fetchImpl: working, endpoints: ["https://a.test"] });
    expect(working).toHaveBeenCalledTimes(1);
  });
});
