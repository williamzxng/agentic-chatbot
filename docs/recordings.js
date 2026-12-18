// Public sample turns from the 18 December 2026 evaluation.
export const recordings = [
  {
    "id": "greeting",
    "prompt": "Hi! How are you?",
    "answer": "Hi! I’m doing well, thanks. How can I help you today?",
    "calls": [],
    "metrics": {
      "durationMs": 1269.221708,
      "modelCalls": 1,
      "inputTokens": 848,
      "outputTokens": 20,
      "missingUsage": false
    }
  },
  {
    "id": "explain-tools",
    "prompt": "Explain function calling in one sentence.",
    "answer": "Function calling lets an AI request a specific external tool or function to get structured data or perform an action, instead of trying to answer everything from its own text generation alone.",
    "calls": [],
    "metrics": {
      "durationMs": 1453.1519999999998,
      "modelCalls": 1,
      "inputTokens": 849,
      "outputTokens": 38,
      "missingUsage": false
    }
  },
  {
    "id": "weather-concept",
    "prompt": "What’s the difference between weather and climate?",
    "answer": "Weather is the short-term state of the atmosphere at a specific place and time—things like today’s temperature, rain, wind, or humidity.\n\nClimate is the long-term average pattern of weather in a region, usually measured over decades.\n\nIn short:\n- Weather = what it’s like now or over the next few days\n- Climate = what it’s usually like over many years",
    "calls": [],
    "metrics": {
      "durationMs": 1137.9149159999997,
      "modelCalls": 1,
      "inputTokens": 851,
      "outputTokens": 80,
      "missingUsage": false
    }
  },
  {
    "id": "multiply",
    "prompt": "What is 147 × 28?",
    "answer": "147 × 28 = 4116",
    "calls": [
      {
        "name": "calculator",
        "arguments": {
          "operation": "multiply",
          "a": 147,
          "b": 28
        },
        "result": 4116
      }
    ],
    "metrics": {
      "durationMs": 1942.72275,
      "modelCalls": 2,
      "inputTokens": 1743,
      "outputTokens": 38,
      "missingUsage": false
    }
  },
  {
    "id": "subtract",
    "prompt": "I had 80 tickets and sold 23. How many are left?",
    "answer": "57 tickets are left.",
    "calls": [
      {
        "name": "calculator",
        "arguments": {
          "operation": "subtract",
          "a": 80,
          "b": 23
        },
        "result": 57
      }
    ],
    "metrics": {
      "durationMs": 2040.900334,
      "modelCalls": 2,
      "inputTokens": 1756,
      "outputTokens": 35,
      "missingUsage": false
    }
  },
  {
    "id": "divide",
    "prompt": "Split 84 photos equally into 7 folders. How many per folder?",
    "answer": "12 photos per folder.",
    "calls": [
      {
        "name": "calculator",
        "arguments": {
          "operation": "divide",
          "a": 84,
          "b": 7
        },
        "result": 12
      }
    ],
    "metrics": {
      "durationMs": 1897.7104170000002,
      "modelCalls": 2,
      "inputTokens": 1756,
      "outputTokens": 35,
      "missingUsage": false
    }
  },
  {
    "id": "divide-zero",
    "prompt": "Use the calculator to divide 12 by zero.",
    "answer": "Division by zero is undefined.",
    "calls": [
      {
        "name": "calculator",
        "arguments": {
          "operation": "divide",
          "a": 12,
          "b": 0
        },
        "result": {
          "error": "Division by zero is undefined."
        }
      }
    ],
    "metrics": {
      "durationMs": 1712.418334,
      "modelCalls": 2,
      "inputTokens": 1751,
      "outputTokens": 36,
      "missingUsage": false
    }
  },
  {
    "id": "two-calculations",
    "prompt": "Use two calculator calls. Add 18 and 24, then divide that result by 7.",
    "answer": "42 ÷ 7 = 6",
    "calls": [
      {
        "name": "calculator",
        "arguments": {
          "operation": "add",
          "a": 18,
          "b": 24
        },
        "result": 42
      },
      {
        "name": "calculator",
        "arguments": {
          "operation": "divide",
          "a": 42,
          "b": 7
        },
        "result": 6
      }
    ],
    "metrics": {
      "durationMs": 5077.500374999998,
      "modelCalls": 3,
      "inputTokens": 2712,
      "outputTokens": 64,
      "missingUsage": false
    }
  },
  {
    "id": "follow-up",
    "prompt": "Now subtract 16 from that.",
    "history": [
      {
        "role": "user",
        "content": "What is 147 × 28?"
      },
      {
        "role": "assistant",
        "content": "4,116."
      }
    ],
    "answer": "4,100.",
    "calls": [
      {
        "name": "calculator",
        "arguments": {
          "operation": "subtract",
          "a": 4116,
          "b": 16
        },
        "result": 4100
      }
    ],
    "metrics": {
      "durationMs": 1566.7961250000008,
      "modelCalls": 2,
      "inputTokens": 1786,
      "outputTokens": 35,
      "missingUsage": false
    }
  },
  {
    "id": "current-weather",
    "prompt": "What’s the weather in Sydney, Australia right now?",
    "answer": "Right now in Sydney, Australia: light drizzle, 21.8°C, with wind at 20.8 km/h.",
    "calls": [
      {
        "name": "weather",
        "arguments": {
          "location": "Sydney, Australia"
        },
        "result": {
          "location": "Sydney, New South Wales, Australia",
          "localTime": "2026-12-18T15:30",
          "timezone": "Australia/Sydney",
          "conditions": "Light drizzle",
          "temperatureC": 21.8,
          "precipitationMm": 0.03,
          "windKmh": 20.8,
          "source": "Open-Meteo"
        }
      }
    ],
    "metrics": {
      "durationMs": 4610.4672500000015,
      "modelCalls": 2,
      "inputTokens": 1804,
      "outputTokens": 49,
      "missingUsage": false
    }
  },
  {
    "id": "missing-city",
    "prompt": "What's the weather right now?",
    "answer": "Which location would you like the current weather for?",
    "calls": [],
    "metrics": {
      "durationMs": 841.740082999997,
      "modelCalls": 1,
      "inputTokens": 848,
      "outputTokens": 14,
      "missingUsage": false
    }
  },
  {
    "id": "future-weather",
    "prompt": "Will it rain in Melbourne, Australia next Friday?",
    "answer": "I can only check current weather, not future forecasts. If you want, I can look up the current conditions in Melbourne, Australia instead.",
    "calls": [],
    "metrics": {
      "durationMs": 1153.0720000000001,
      "modelCalls": 1,
      "inputTokens": 852,
      "outputTokens": 32,
      "missingUsage": false
    }
  },
  {
    "id": "convert-aud",
    "prompt": "How much is 100 AUD in USD?",
    "answer": "100 AUD is 64.17 USD at a reference rate of 0.64169 USD per AUD, dated 2026-12-18.",
    "calls": [
      {
        "name": "currency_exchange",
        "arguments": {
          "amount": 100,
          "from": "AUD",
          "to": "USD"
        },
        "result": {
          "amount": 100,
          "from": "AUD",
          "to": "USD",
          "convertedAmount": 64.17,
          "rate": 0.64169,
          "rateDate": "2026-12-18",
          "source": "Frankfurter"
        }
      }
    ],
    "metrics": {
      "durationMs": 2159.791083,
      "modelCalls": 2,
      "inputTokens": 1783,
      "outputTokens": 61,
      "missingUsage": false
    }
  },
  {
    "id": "reverse-currencies",
    "prompt": "Convert 75 USD to AUD.",
    "answer": "75 USD = 116.88 AUD\n\nRate: 1 USD = 1.5584 AUD\nRate date: 2026-12-18",
    "calls": [
      {
        "name": "currency_exchange",
        "arguments": {
          "amount": 75,
          "from": "USD",
          "to": "AUD"
        },
        "result": {
          "amount": 75,
          "from": "USD",
          "to": "AUD",
          "convertedAmount": 116.88,
          "rate": 1.5584,
          "rateDate": "2026-12-18",
          "source": "Frankfurter"
        }
      }
    ],
    "metrics": {
      "durationMs": 2069.331833,
      "modelCalls": 2,
      "inputTokens": 1779,
      "outputTokens": 62,
      "missingUsage": false
    }
  },
  {
    "id": "missing-currency",
    "prompt": "Convert 100 AUD.",
    "answer": "Which currency would you like to convert 100 AUD into?",
    "calls": [],
    "metrics": {
      "durationMs": 890.8826670000017,
      "modelCalls": 1,
      "inputTokens": 847,
      "outputTokens": 16,
      "missingUsage": false
    }
  },
  {
    "id": "disabled-weather",
    "prompt": "Check the current temperature in Tokyo, Japan.",
    "answer": "I’m sorry, I can’t check live weather because the weather tool is disabled.",
    "calls": [],
    "metrics": {
      "durationMs": 893.2654999999977,
      "modelCalls": 1,
      "inputTokens": 782,
      "outputTokens": 21,
      "missingUsage": false
    }
  },
  {
    "id": "document-lookup",
    "prompt": "According to the Orbit House handoff, what lens is used for the opening dolly shot?",
    "answer": "The opening dolly shot uses a 35 mm lens, according to orbit-house-handoff.pdf chunk 3.",
    "calls": [
      {
        "name": "search_documents",
        "arguments": {
          "query": "In the Orbit House handoff, what lens is used for the opening dolly shot?"
        },
        "result": [
          "orbit-house-handoff.pdf#1",
          "orbit-house-handoff.pdf#2",
          "orbit-house-handoff.pdf#3",
          "orbit-house-handoff.pdf#6",
          "orbit-house-handoff.pdf#7",
          "orbit-house-handoff.pdf#8",
          "orbit-house-handoff.pdf#9"
        ]
      }
    ],
    "metrics": {
      "durationMs": 3806.200665999997,
      "modelCalls": 2,
      "inputTokens": 1946,
      "outputTokens": 62,
      "missingUsage": false
    }
  },
  {
    "id": "document-calculation",
    "prompt": "From the Orbit House handoff, find the opening dolly lens and calculate its focal length with a 2× teleconverter.",
    "answer": "The opening dolly shot uses a 35 mm lens, and with a 2× teleconverter it becomes 70 mm.\n\nSource: orbit-house-handoff.pdf, chunk 3.",
    "calls": [
      {
        "name": "search_documents",
        "arguments": {
          "query": "In the Orbit House handoff, what is the opening dolly lens, and what focal length would it have with a 2× teleconverter?"
        },
        "result": [
          "orbit-house-handoff.pdf#1",
          "orbit-house-handoff.pdf#2",
          "orbit-house-handoff.pdf#3",
          "orbit-house-handoff.pdf#6",
          "orbit-house-handoff.pdf#7",
          "orbit-house-handoff.pdf#8",
          "orbit-house-handoff.pdf#9"
        ]
      },
      {
        "name": "calculator",
        "arguments": {
          "operation": "multiply",
          "a": 35,
          "b": 2
        },
        "result": 70
      }
    ],
    "metrics": {
      "durationMs": 3828.425166999994,
      "modelCalls": 3,
      "inputTokens": 3118,
      "outputTokens": 115,
      "missingUsage": false
    }
  },
  {
    "id": "missing-evidence",
    "prompt": "According to Studio notes.txt, who bought the lantern?",
    "answer": "I couldn’t find any information in Studio notes.txt about who bought the lantern. The relevant chunks only mention a blue lantern and a lighting review.",
    "calls": [
      {
        "name": "search_documents",
        "arguments": {
          "query": "In Studio notes.txt, who bought the lantern?"
        },
        "result": [
          "Studio notes.txt#1",
          "Studio notes.txt#2",
          "Studio notes.txt#3",
          "Studio notes.txt#4"
        ]
      }
    ],
    "metrics": {
      "durationMs": 2415.8948760000058,
      "modelCalls": 2,
      "inputTokens": 1702,
      "outputTokens": 60,
      "missingUsage": false
    }
  },
  {
    "id": "decline-search",
    "prompt": "According to the Orbit House handoff, what lens is used for the opening dolly shot?",
    "answer": "Document search declined. I stopped here.",
    "calls": [],
    "metrics": {
      "durationMs": 1011.0212080000056,
      "modelCalls": 1,
      "inputTokens": 861,
      "outputTokens": 35,
      "missingUsage": false
    }
  }
];
