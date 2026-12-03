/** JSON for a <script type="application/ld+json"> tag. "<" is escaped so text from buyers,
 *  admins or imported data can never close the script tag and run as HTML. */
export const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
