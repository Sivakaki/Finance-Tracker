import cron from "node-cron";
import RecurringTransaction from "../models/RecurringTransaction.js";
import Transaction from "../models/Transaction.js";
import Wallet from "../models/Wallet.js";

function advanceDate(date, frequency) {
  const next = new Date(date);
  if (frequency === "daily") next.setDate(next.getDate() + 1);
  if (frequency === "weekly") next.setDate(next.getDate() + 7);
  if (frequency === "monthly") next.setMonth(next.getMonth() + 1);
  if (frequency === "yearly") next.setFullYear(next.getFullYear() + 1);
  return next;
}

export async function processDueRecurring() {
  const now = new Date();
  const dueRules = await RecurringTransaction.find({
    isActive: true,
    nextRunDate: { $lte: now },
  });

  for (const rule of dueRules) {
    if (rule.endDate && rule.nextRunDate > rule.endDate) {
      rule.isActive = false;
      await rule.save();
      continue;
    }

    const alreadyProcessed = await Transaction.exists({
      recurringId: rule._id,
      date: rule.nextRunDate,
    });

    if (!alreadyProcessed) {
      await Transaction.create({
        userId: rule.userId,
        walletId: rule.walletId,
        type: rule.type,
        amount: rule.amount,
        categoryId: rule.categoryId,
        description: rule.description || `Recurring ${rule.type}`,
        date: rule.nextRunDate,
        isRecurring: true,
        recurringId: rule._id,
      });

      const delta = rule.type === "income" ? rule.amount : -rule.amount;
      await Wallet.findByIdAndUpdate(rule.walletId, {
        $inc: { balance: delta },
      });
    }

    rule.lastProcessedAt = now;
    rule.nextRunDate = advanceDate(rule.nextRunDate, rule.frequency);
    await rule.save();
  }
}

export function startRecurringJob() {
  processDueRecurring().catch((err) =>
    console.error("Recurring catch-up error:", err),
  );
  cron.schedule("0 * * * *", () => {
    processDueRecurring().catch((err) =>
      console.error("Recurring cron error:", err),
    );
  });
}
