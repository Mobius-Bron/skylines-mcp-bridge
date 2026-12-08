using System;
using AutoCities;

int passed = 0;
void Reject(string text) {
    try { Json.Parse(text); } catch { passed++; return; }
    throw new Exception("Accepted malformed JSON: " + text);
}
foreach (var invalid in new[] { "{} trailing", "{\"x\":1,\"x\":2}", "[1,]", "{\"x\":1,}", "01", "+1", ".1", "1.", "1e9999", "\"\\q\"", "\"\\u00\"", "\"line\nfeed\"", "truefalse", "", "undefined" }) Reject(invalid);
Reject(new string('[', 26) + "0" + new string(']', 26));
foreach (var valid in new[] { "null", "true", "false", "0", "-1.25e+4", "{\"city\":\"澄湾\\uD83C\\uDFD9\",\"a\":[1,null,true]}", "\"\\b\\f\\n\\r\\t\\\\\\\"\\/\"", " \t{}\r\n" }) {
    string serialized = Json.Stringify(Json.Parse(valid));
    if (Json.Stringify(Json.Parse(serialized)) != serialized) throw new Exception("Roundtrip failed");
    passed++;
}
try { Json.Stringify(double.NaN); throw new Exception("NaN accepted"); } catch (FormatException) { passed++; }
Console.WriteLine($"Core JSON checks passed: {passed}");
