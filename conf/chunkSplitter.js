/**
 * Splits third-party code into a single long-lived `vendor` chunk.
 *
 * A chunk per package fragments caching into dozens of tiny requests and stalls
 * the first paint behind a waterfall; one vendor chunk stays cached across app
 * releases and costs a single request.
 *
 * Used as the `name` of one `output.codeSplitting` group (ADR-0021): a string places the
 * module in that chunk, `null` declines it.
 *
 * @param {string} id absolute module id
 * @returns {string | null} chunk name, or null to leave placement to the bundler
 */
export const chunkSplitter = (id) => (id.includes('node_modules') ? 'vendor' : null);
