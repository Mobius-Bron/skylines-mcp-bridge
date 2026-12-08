using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace AutoCities
{
    // Strict, bounded JSON for the old Mono runtime; no external assemblies.
    internal static class Json
    {
        public static Dictionary<string, object> Object(params object[] pairs)
        {
            var result = new Dictionary<string, object>();
            for (int i = 0; i < pairs.Length; i += 2) result.Add((string)pairs[i], pairs[i + 1]);
            return result;
        }
        public static object Parse(string text)
        {
            var parser = new Parser(text);
            object result = parser.Read(0);
            parser.White();
            if (parser.Position != text.Length) throw new FormatException("Trailing JSON data");
            return result;
        }
        public static string Stringify(object value)
        {
            var output = new StringBuilder(); Write(output, value); return output.ToString();
        }
        static void Write(StringBuilder output, object value)
        {
            if (value == null) { output.Append("null"); return; }
            if (value is string)
            {
                output.Append('"');
                foreach (char c in (string)value)
                {
                    switch (c)
                    {
                        case '"': output.Append("\\\""); break;
                        case '\\': output.Append("\\\\"); break;
                        case '\b': output.Append("\\b"); break;
                        case '\f': output.Append("\\f"); break;
                        case '\n': output.Append("\\n"); break;
                        case '\r': output.Append("\\r"); break;
                        case '\t': output.Append("\\t"); break;
                        default:
                            if (c < 32 || char.IsSurrogate(c)) output.Append("\\u" + ((int)c).ToString("x4"));
                            else output.Append(c);
                            break;
                    }
                }
                output.Append('"'); return;
            }
            if (value is bool) { output.Append((bool)value ? "true" : "false"); return; }
            var map = value as IDictionary;
            if (map != null)
            {
                output.Append('{'); bool first = true;
                var keys = new List<string>(); foreach (DictionaryEntry item in map) keys.Add((string)item.Key); keys.Sort(StringComparer.Ordinal);
                foreach (string key in keys)
                {
                    if (!first) output.Append(','); first = false;
                    Write(output, key); output.Append(':'); Write(output, map[key]);
                }
                output.Append('}'); return;
            }
            var sequence = value as IEnumerable;
            if (sequence != null)
            {
                output.Append('['); bool first = true;
                foreach (object item in sequence) { if (!first) output.Append(','); first = false; Write(output, item); }
                output.Append(']'); return;
            }
            if (value is IConvertible && !(value is char) && !(value is DateTime))
            {
                double number = Convert.ToDouble(value, CultureInfo.InvariantCulture);
                if (double.IsNaN(number) || double.IsInfinity(number)) throw new FormatException("Nonfinite result");
                output.Append(Convert.ToString(value, CultureInfo.InvariantCulture)); return;
            }
            throw new FormatException("Unsupported JSON value: " + value.GetType().Name);
        }
        sealed class Parser
        {
            readonly string text;
            public int Position;
            public Parser(string text) { this.text = text; }
            public void White() { while (Position < text.Length && " \t\r\n".IndexOf(text[Position]) >= 0) Position++; }
            bool Take(char c) { White(); if (Position < text.Length && text[Position] == c) { Position++; return true; } return false; }
            void Require(char c) { if (!Take(c)) throw new FormatException("Expected " + c); }
            public object Read(int depth)
            {
                if (depth > 24) throw new FormatException("JSON too deep");
                White(); if (Position >= text.Length) throw new FormatException("Unexpected end");
                char c = text[Position];
                if (c == '"') return String();
                if (Take('{'))
                {
                    var map = new Dictionary<string, object>(); if (Take('}')) return map;
                    do { White(); string key = String(); Require(':'); map.Add(key, Read(depth + 1)); } while (Take(','));
                    Require('}'); return map;
                }
                if (Take('['))
                {
                    var array = new List<object>(); if (Take(']')) return array;
                    do { array.Add(Read(depth + 1)); } while (Take(',')); Require(']'); return array;
                }
                foreach (string literal in new[] { "true", "false", "null" })
                    if (Position + literal.Length <= text.Length && text.Substring(Position, literal.Length) == literal)
                    { Position += literal.Length; return literal == "null" ? null : (object)(literal == "true"); }
                int start = Position;
                while (Position < text.Length && "-+0123456789.eE".IndexOf(text[Position]) >= 0) Position++;
                string numberText = text.Substring(start, Position - start);
                double number;
                if (!Regex.IsMatch(numberText, @"\A-?(0|[1-9][0-9]*)(\.[0-9]+)?([eE][+-]?[0-9]+)?\z") ||
                    !double.TryParse(numberText, NumberStyles.Float, CultureInfo.InvariantCulture, out number) ||
                    double.IsNaN(number) || double.IsInfinity(number)) throw new FormatException("Invalid number");
                return number;
            }
            string String()
            {
                Require('"'); var output = new StringBuilder();
                while (Position < text.Length)
                {
                    char c = text[Position++];
                    if (c == '"') return output.ToString();
                    if (c < 32) throw new FormatException("Unescaped control character");
                    if (c != '\\') { output.Append(c); continue; }
                    if (Position >= text.Length) break;
                    char escape = text[Position++];
                    switch (escape)
                    {
                        case '"': output.Append('"'); break;
                        case '\\': output.Append('\\'); break;
                        case '/': output.Append('/'); break;
                        case 'b': output.Append('\b'); break;
                        case 'f': output.Append('\f'); break;
                        case 'n': output.Append('\n'); break;
                        case 'r': output.Append('\r'); break;
                        case 't': output.Append('\t'); break;
                        case 'u':
                            if (Position + 4 > text.Length) throw new FormatException("Truncated escape");
                            output.Append((char)int.Parse(text.Substring(Position, 4), NumberStyles.HexNumber, CultureInfo.InvariantCulture));
                            Position += 4; break;
                        default: throw new FormatException("Invalid escape");
                    }
                }
                throw new FormatException("Unterminated string");
            }
        }
    }
}
