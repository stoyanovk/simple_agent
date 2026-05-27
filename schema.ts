export const parsedItemSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    type: {
      type: "string",
      enum: ["event", "reminder", "unknown"],
    },
    title: {
      type: ["string", "null"],
    },
    description: {
      type: ["string", "null"],
    },
    date: {
      type: ["string", "null"],
    },
    time: {
      type: ["string", "null"],
    },
    timezone: {
      type: ["string", "null"],
    },
    is_all_day: {
      type: "boolean",
    },
    recurrence: {
      type: ["object", "null"],
      additionalProperties: false,
      properties: {
        frequency: {
          type: "string",
          enum: ["daily", "weekly", "monthly", "yearly"],
        },
        interval: {
          type: ["number", "null"],
        },
        weekdays: {
          type: ["array", "null"],
          items: {
            type: "string",
            enum: [
              "monday",
              "tuesday",
              "wednesday",
              "thursday",
              "friday",
              "saturday",
              "sunday",
            ],
          },
        },
        ordinal: {
          type: ["number", "null"],
        },
        month_day: {
          type: ["number", "null"],
        },
        until: {
          type: ["string", "null"],
        },
      },
      required: [
        "frequency",
        "interval",
        "weekdays",
        "ordinal",
        "month_day",
        "until",
      ],
    },
    confidence: {
      type: "number",
      minimum: 0,
      maximum: 1,
    },
    clarification_question: {
      type: ["string", "null"],
    },
  },
  required: [
    "type",
    "title",
    "description",
    "date",
    "time",
    "timezone",
    "is_all_day",
    "recurrence",
    "confidence",
    "clarification_question",
  ],
};
