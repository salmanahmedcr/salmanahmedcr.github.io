const toolCatalog = [
  ["Currency Converter", "Convert USD, EUR, GBP, PKR, AED, INR, CAD, AUD, and more.", "browser"],
  ["Meter to Feet", "Convert meters into feet instantly.", "browser"],
  ["Feet to Meter", "Convert feet into meters instantly.", "browser"],
  ["KG to LBS", "Convert kilograms into pounds.", "browser"],
  ["Celsius to Fahrenheit", "Convert temperature between Celsius, Fahrenheit, and Kelvin.", "browser"],
  ["Area Converter", "Convert square meters, square feet, acres, and hectares.", "browser"],
  ["Volume Converter", "Convert liters, gallons, milliliters, and cubic meters.", "browser"],
  ["Speed Converter", "Convert km/h, mph, meters per second, and knots.", "browser"],
  ["Data Storage Converter", "Convert KB, MB, GB, TB, and bytes.", "browser"],
  ["Time Zone Converter", "Convert times across major world time zones.", "browser"],
  ["Age Calculator", "Calculate exact age from a birth date.", "browser"],
  ["Loan EMI Calculator", "Estimate monthly loan payments.", "browser"],
  ["Percentage Calculator", "Calculate percentages quickly.", "browser"],
  ["Fuel Economy Converter", "Convert MPG, km/L, and L/100km.", "browser"],
  ["Cooking Measurement Converter", "Convert cups, tablespoons, teaspoons, milliliters, and liters.", "browser"],
  ["Power Converter", "Convert watts, kilowatts, horsepower, and BTU per hour.", "browser"],
  ["Energy Converter", "Convert joules, kilowatt-hours, calories, and BTU.", "browser"],
  ["Pressure Converter", "Convert pascal, bar, psi, atm, and torr.", "browser"],
  ["Screen DPI Calculator", "Calculate screen PPI from resolution and diagonal size.", "browser"],
  ["Crypto Price Converter", "Convert BTC, ETH, BNB, SOL, XRP, DOGE, and USD using fallback prices.", "browser"],
  ["PDF to Word", "Editable DOCX export using a backend LibreOffice/OCR engine.", "server"],
  ["Word to PDF", "Convert DOC/DOCX files to clean PDFs.", "server"],
  ["PDF Compress", "Reduce PDF size with Ghostscript or qpdf.", "server"],
  ["PDF Merge", "Combine multiple PDFs into one document.", "server"],
  ["PDF Split", "Extract pages or ranges from a PDF.", "server"],
  ["PDF to JPG/PNG", "Render pages into image files.", "server"],
  ["Images to PDF", "Create a PDF from JPG, PNG, WEBP, BMP, or SVG files.", "browser"],
  ["PNG to JPG", "Convert image format locally.", "browser"],
  ["JPG to PNG", "Convert image format locally.", "browser"],
  ["WEBP to JPG/PNG", "Convert modern web images locally.", "browser"],
  ["PNG to WEBP", "Convert PNG images to smaller high-quality WEBP files.", "browser"],
  ["BMP to JPG/PNG", "Convert bitmap images locally.", "browser"],
  ["SVG to PNG/JPG/WEBP", "Rasterize vector graphics locally.", "browser"],
  ["Image Resize", "Resize before download.", "browser"],
  ["Image Compress", "Control JPG/WEBP quality.", "browser"],
  ["Image Editor", "Crop, erase, draw, rotate, flip, resize, and adjust filters locally.", "browser"],
  ["Image Crop", "Crop an image by percentage controls in the browser.", "browser"],
  ["Image Eraser", "Erase unwanted areas manually with a brush.", "browser"],
  ["Image Draw/Markup", "Draw quick highlights or annotations over an image.", "browser"],
  ["Image Rotate/Flip", "Rotate left, rotate right, or flip horizontally.", "browser"],
  ["Image Brightness/Contrast", "Adjust brightness, contrast, and saturation.", "browser"],
  ["MP4 to MP3", "Extract audio with FFmpeg.", "server"],
  ["MOV/MKV/AVI to MP4", "Normalize video formats with FFmpeg.", "server"],
  ["Video to GIF", "Create GIF previews from video clips.", "server"],
  ["MP3/WAV/M4A/FLAC", "Convert audio files with FFmpeg.", "server"],
  ["ZIP/RAR/7Z Extract", "Unpack archives safely on a backend worker.", "server"],
  ["Files to ZIP", "Bundle selected files into a ZIP archive.", "server"],
  ["CSV to JSON", "Convert spreadsheet data locally.", "browser"],
  ["JSON to CSV", "Flatten arrays of objects locally.", "browser"],
  ["XML to JSON", "Parse XML into JSON locally.", "browser"],
  ["JSON to XML", "Convert JSON objects into XML locally.", "browser"],
  ["TXT to HTML", "Wrap plain text as readable HTML.", "browser"],
  ["HTML to TXT", "Strip markup into readable text.", "browser"],
  ["Markdown to HTML", "Convert basic Markdown syntax locally.", "browser"],
  ["Base64 Encode/Decode", "Transform text payloads locally.", "browser"],
  ["Remove Duplicate Lines", "Remove repeated lines from text while keeping the first copy.", "browser"],
  ["Text to Slug", "Turn titles and phrases into clean SEO-friendly URL slugs.", "browser"],
  ["Lorem Ipsum Generator", "Generate placeholder paragraphs for layouts and mockups.", "browser"],
  ["Find and Replace", "Find text and replace it instantly in the browser.", "browser"],
  ["Date Difference Calculator", "Calculate days, weeks, months, and years between dates.", "browser"],
  ["Countdown Timer", "Calculate the time remaining until a target date and time.", "browser"],
  ["Working Days Calculator", "Count working days between two dates with weekend exclusion.", "browser"],
  ["HEX RGB Converter", "Convert HEX colors to RGB and RGB colors to HEX.", "browser"],
  ["Palette Generator", "Generate harmonious color palettes from a base color.", "browser"],
  ["Gradient Generator", "Create CSS linear gradients from two colors.", "browser"],
  ["Contrast Checker", "Check text and background color contrast for WCAG readability.", "browser"],
  ["Number to Words", "Convert numbers into written English words.", "browser"],
  ["Roman Numeral Converter", "Convert numbers to Roman numerals and Roman numerals to numbers.", "browser"],
  ["Binary Hex Decimal Converter", "Convert values between binary, decimal, and hexadecimal.", "browser"],
  ["JWT Decoder", "Decode JWT header and payload locally in the browser.", "browser"],
  ["BMI Calculator", "Calculate body mass index from height and weight.", "browser"],
  ["BMR Calculator", "Estimate basal metabolic rate using the Mifflin-St Jeor formula.", "browser"],
  ["TDEE Calculator", "Estimate total daily energy expenditure from BMR and activity.", "browser"],
  ["Calorie Macro Calculator", "Estimate calories, protein, fat, and carbs for fitness goals.", "browser"],
  ["Body Fat Estimator", "Estimate body fat percentage using circumference measurements.", "browser"],
  ["Ideal Weight Calculator", "Estimate ideal weight ranges from height and sex.", "browser"],
  ["Pregnancy Due Date Calculator", "Estimate pregnancy due date from last menstrual period.", "browser"],
  ["Ovulation Calculator", "Estimate ovulation date and fertile window from cycle length.", "browser"],
  ["Image OCR", "Extract text from screenshots using Tesseract.", "server"],
  ["EPUB/MOBI/PDF ebooks", "Convert ebook formats using Calibre.", "server"],
  ["Tip Calculator", "Calculate tip amount, total bill, and per-person split.", "browser"],
  ["Typing Speed Test", "Measure words per minute and accuracy in your browser.", "browser"],
  ["Online Stopwatch", "Start, stop, and record lap times in the browser.", "browser"],
  ["What Is My IP", "Find your public IP address and location.", "browser"],
  ["Scientific Calculator", "Evaluate math expressions with sqrt, trig, log, and more.", "browser"],
  ["Pomodoro Timer", "25-minute focus timer with automatic break switching.", "browser"],
  ["Mortgage Calculator", "Calculate monthly payment, total interest, and total cost.", "browser"],
  ["GPA Calculator", "Calculate cumulative GPA from letter grades and credit hours.", "browser"],
  ["Grade Calculator", "Calculate final grade from weighted assignment scores.", "browser"],
  ["Compound Interest Calculator", "Project future value with compound interest over time.", "browser"],
  ["Sleep Calculator", "Find optimal bedtime or wake time based on 90-minute sleep cycles.", "browser"],
  ["Hours Calculator", "Calculate hours worked between two times with break deduction.", "browser"],
  ["Percentage Change Calculator", "Calculate percentage increase or decrease between two values.", "browser"],
  ["Aspect Ratio Calculator", "Find aspect ratio and scale dimensions proportionally.", "browser"],
  ["Salary Calculator", "Convert any pay rate between hourly, weekly, monthly, and annual.", "browser"],
  ["Standard Deviation Calculator", "Calculate mean, median, SD, and variance from a number list.", "browser"],
  ["ROI Calculator", "Calculate return on investment and annualized CAGR.", "browser"],
  ["Days Until Calculator", "Count days remaining until any named date.", "browser"],
  ["Text Repeater", "Repeat any text a set number of times with a custom separator.", "browser"],
  ["Calorie Deficit Calculator", "Find daily calorie target and estimated date to reach goal weight.", "browser"],
  ["Retirement Calculator", "Project savings balance at retirement from contributions and growth.", "browser"],
  ["Discount Calculator", "Calculate sale price and savings from a discount percentage.", "browser"],
  ["Average Calculator", "Calculate mean, median, mode, and range from a number list.", "browser"],
  ["px to rem Converter", "Convert between CSS pixel and rem units with a custom base size.", "browser"],
  ["Fraction Calculator", "Add, subtract, multiply, and divide fractions with simplified results.", "browser"],
  ["Sales Tax Calculator", "Calculate sales tax amount and total price from a tax rate.", "browser"],
  ["Paycheck Calculator", "Estimate take-home pay after federal tax, state tax, FICA, and deductions.", "browser"],
  ["Time Calculator", "Add or subtract hours, minutes, and seconds to get duration totals.", "browser"],
  ["Quadratic Formula Solver", "Solve quadratic equations ax²+bx+c=0 with real or complex roots.", "browser"],
  ["Triangle Calculator", "Solve any triangle from sides and angles using SSS, SAS, or ASA.", "browser"],
  ["Ratio Calculator", "Simplify ratios, find missing proportion values, and scale ratios.", "browser"],
  ["Water Intake Calculator", "Get your personalized daily water intake recommendation.", "browser"],
  ["Running Pace Calculator", "Calculate running pace, finish time, or distance from two known values.", "browser"],
  ["Inflation Calculator", "See how inflation affects purchasing power across any time range.", "browser"],
  ["Love Calculator", "Fun compatibility score based on two names - for entertainment.", "browser"],
  ["Net Worth Calculator", "Calculate total net worth from assets and liabilities.", "browser"],
  ["Auto Loan Calculator", "Estimate monthly auto loan payments with tax, down payment, and trade-in.", "browser"],
  ["Car Payment Calculator", "Calculate car payment, amount financed, and total interest.", "browser"],
  ["Investment Calculator", "Project investment growth from monthly contributions and annual return.", "browser"],
  ["Calorie Calculator", "Estimate BMR, maintenance calories, and goal calorie targets.", "browser"],
  ["Final Grade Calculator", "Find the score needed on a final exam to reach a target grade.", "browser"],
  ["Half Birthday Calculator", "Find the date exactly six months after a birthday.", "browser"],
  ["Twins Name Generator", "Generate twin baby name pair ideas by style and pair type.", "browser"],
  ["Loan Calculator", "Calculate monthly loan payment, total paid, and total interest.", "browser"],
  ["Amortization Calculator", "Estimate payoff time and total interest with optional extra payments.", "browser"],
  ["Debt Payoff Calculator", "Find how long it takes to pay off debt with a fixed monthly payment.", "browser"],
  ["Credit Card Payoff Calculator", "Calculate credit card payoff time and interest from balance, APR, and payment.", "browser"],
  ["Rent Calculator", "Estimate an affordable monthly rent budget from income and expenses.", "browser"],
  ["House Affordability Calculator", "Estimate home price from income, debts, down payment, and mortgage rate.", "browser"],
  ["Interest Calculator", "Calculate simple or compound interest over time.", "browser"],
  ["Savings Calculator", "Project savings growth from deposits and annual yield.", "browser"],
  ["Tax Refund Calculator", "Estimate refund or amount due from liability, withholding, credits, and payments.", "browser"],
  ["Concrete Calculator", "Calculate concrete volume in cubic yards for slabs and pads.", "browser"],
  ["Roof Pitch Calculator", "Calculate roof pitch, angle, and slope factor from rise and run.", "browser"],
  ["Roofing Calculator", "Estimate roof area and roofing squares from footprint and pitch.", "browser"],
  ["Graphing Calculator", "Evaluate a function over an x range and generate a value table.", "browser"],
  ["Integral Calculator", "Approximate a definite integral using Simpson's rule.", "browser"],
  ["Derivative Calculator", "Approximate the derivative of a function at a point.", "browser"],
  ["Algebra Calculator", "Solve simple linear equations and quadratic equations.", "browser"],
  ["Matrix Calculator", "Calculate determinant, trace, and inverse for a 2x2 matrix.", "browser"],
  ["Log Calculator", "Calculate logarithms for any positive value and base.", "browser"],
  ["Date Calculator", "Add or subtract days from a date.", "browser"],
  ["Business Days Calculator", "Count weekdays between two dates.", "browser"],
  ["Pregnancy Week Calculator", "Estimate pregnancy week and due date from LMP.", "browser"],
  ["Baby Age Calculator", "Calculate baby age in years, months, days, weeks, and total days.", "browser"],
  ["Snow Day Calculator", "Estimate snow day chance from forecast, temperature, wind, and school type.", "browser"],
  ["Paint Calculator", "Estimate gallons of paint needed for room walls.", "browser"],
  ["Tile Calculator", "Estimate tile count from room size, tile size, and waste percentage.", "browser"],
["FHA Loan Calculator", "Estimate an FHA mortgage payment, loan amount, and upfront mortgage insurance.", "browser"],
["Mortgage Refinance Calculator", "Compare a current mortgage with a new refinance payment and break-even point.", "browser"],
["PMI Calculator", "Estimate private mortgage insurance from home price, down payment, and loan-to-value.", "browser"],
["APR Calculator", "Estimate the annual percentage rate of a loan including upfront fees.", "browser"],
["Escrow Calculator", "Estimate monthly property tax, homeowners insurance, HOA, and escrow costs.", "browser"],
["Tax Bracket Calculator", "Estimate federal income tax and marginal tax bracket from taxable income and filing status.", "browser"],
["Estimated Tax Calculator", "Estimate federal tax, withholding, refund, or amount due from annual income.", "browser"],
["Profit Margin Calculator", "Calculate gross profit, net profit, gross margin, and net margin.", "browser"],
["Travel Time Calculator", "Calculate travel time, arrival time, and average speed from distance and speed.", "browser"],
["Mulch Calculator", "Estimate cubic yards and bags of mulch needed for a garden bed.", "browser"],
["Gravel Calculator", "Estimate tons and cubic yards of gravel needed for an area.", "browser"],
["Square Footage Calculator", "Calculate floor or wall area and perimeter from rectangular dimensions.", "browser"],
["Drywall Calculator", "Estimate drywall sheets, screws, and joint compound for a room.", "browser"],
["Flooring Calculator", "Estimate flooring area, waste, and boxes needed for a room.", "browser"],
["Stair Calculator", "Estimate stair risers, treads, total run, and stair angle.", "browser"],
["Fence Calculator", "Estimate fence posts, panels, gates, and total fence materials.", "browser"],
["Simplify Fractions Calculator", "Reduce a fraction to lowest terms and show decimal and percentage forms.", "browser"],
["GCF Calculator", "Find the greatest common factor of two or more whole numbers.", "browser"],
["LCM Calculator", "Find the least common multiple of two or more whole numbers.", "browser"],
["Degrees to Radians Converter", "Convert angles between degrees and radians instantly.", "browser"],
];

const API_BASE = "https://api.wattcrunch.tech";
const toolCategoryGroups = [
  { id: "pdf-tools", title: "PDF tools", description: "Merge, split, compress, convert, OCR, protect, and organize PDF files.", tools: ["PDF to Word", "Word to PDF", "PDF Compress", "PDF to Text", "PDF Metadata Remover", "PDF Extract Images", "PDF Extract Pages", "Resume PDF Compressor", "PDF OCR"] },
  { id: "image-tools", title: "Image tools", description: "Convert, resize, compress, crop, erase, rotate, and edit images.", tools: ["PNG to JPG", "JPG to PNG", "JPG Compress", "PNG Compress", "WEBP Compress", "PNG to WEBP", "Resize Image by KB", "Remove EXIF Metadata", "Passport Photo Maker", "Signature Resizer"] },
  { id: "document-tools", title: "Document and data", description: "Move between documents, ebooks, text, JSON, CSV, XML, and web formats.", tools: ["CSV to JSON", "JSON to CSV", "CSV Formatter", "CSV Splitter", "JSON to Excel", "Excel to JSON", "Text to PDF", "Word to Text"] },
  { id: "text-tools", title: "Text tools", description: "Count, clean, convert, replace, slugify, and generate placeholder text.", tools: ["Character Counter", "Case Converter", "Remove Duplicate Lines", "Text to Slug", "Lorem Ipsum Generator", "Find and Replace"] },
  { id: "media-tools", title: "Video, audio, archives", description: "Extract audio, normalize media files, create ZIP files, and unpack archives.", tools: ["MP4 to MP3", "MOV/MKV/AVI to MP4", "Video to GIF", "MP3/WAV/M4A/FLAC", "ZIP/RAR/7Z Extract", "Files to ZIP"] },
  { id: "fun-tools", title: "Fun and random tools", description: "Coin flips, dice, wheels, names, captions, flags, quizzes, and random generators.", tools: ["Flip a Coin", "Dice Roller", "Random Number Generator", "Spin the Wheel", "Random Name Picker", "Twins Name Generator", "Caption Generator", "Meme Text Generator", "Country Flag Generator"] },
  { id: "calculator-tools", title: "Calculators", description: "Financial, academic, health, time, and everyday calculators - all free, all in the browser.", tools: ["Tip Calculator", "Mortgage Calculator", "Loan Calculator", "Amortization Calculator", "Auto Loan Calculator", "Car Payment Calculator", "Debt Payoff Calculator", "Credit Card Payoff Calculator", "Rent Calculator", "House Affordability Calculator", "Investment Calculator", "Interest Calculator", "Savings Calculator", "Tax Refund Calculator", "Calorie Calculator", "Half Birthday Calculator", "Final Grade Calculator", "GPA Calculator", "Grade Calculator", "Compound Interest Calculator", "Salary Calculator", "ROI Calculator", "Retirement Calculator", "Discount Calculator", "Concrete Calculator", "Roof Pitch Calculator", "Roofing Calculator", "Graphing Calculator", "Integral Calculator", "Derivative Calculator", "Algebra Calculator", "Matrix Calculator", "Log Calculator", "Date Calculator", "Business Days Calculator", "Pregnancy Week Calculator", "Baby Age Calculator", "Snow Day Calculator", "Paint Calculator", "Tile Calculator", "FHA Loan Calculator", "Mortgage Refinance Calculator", "PMI Calculator", "APR Calculator", "Escrow Calculator", "Tax Bracket Calculator", "Estimated Tax Calculator", "Profit Margin Calculator", "Travel Time Calculator", "Mulch Calculator", "Gravel Calculator", "Square Footage Calculator", "Drywall Calculator", "Flooring Calculator", "Stair Calculator", "Fence Calculator", "Simplify Fractions Calculator", "GCF Calculator", "LCM Calculator", "Degrees to Radians Converter", "Percentage Change Calculator", "Average Calculator", "Standard Deviation Calculator", "Sleep Calculator", "Hours Calculator", "Days Until Calculator", "Calorie Deficit Calculator", "Aspect Ratio Calculator", "px to rem Converter", "BMI Calculator", "BMR Calculator", "TDEE Calculator", "Calorie Macro Calculator", "Fraction Calculator", "Sales Tax Calculator", "Paycheck Calculator", "Time Calculator", "Quadratic Formula Solver", "Triangle Calculator", "Ratio Calculator", "Water Intake Calculator", "Running Pace Calculator", "Inflation Calculator", "Net Worth Calculator"] },
  { id: "productivity-tools", title: "Productivity and time tools", description: "Typing speed test, Pomodoro timer, stopwatch, and text utilities for everyday tasks.", tools: ["Typing Speed Test", "Pomodoro Timer", "Online Stopwatch", "Countdown Timer", "Working Days Calculator", "Text Repeater", "Lorem Ipsum Generator", "Word Counter", "Case Converter"] },
  { id: "network-tools", title: "Network and IP tools", description: "Find IP addresses, check DNS, WHOIS, and network information.", tools: ["What Is My IP", "IP Address Lookup", "DNS Lookup", "WHOIS Lookup"] },
  { id: "exchanger-tools", title: "Unit converters", description: "Currency, units, dates, health, time zones, age, loans, percentages, fuel, power, and pressure.", tools: ["Currency Converter", "Meter to Feet", "KG to LBS", "Date Difference Calculator", "Working Days Calculator", "Age Calculator", "Loan EMI Calculator", "Percentage Calculator", "Scientific Calculator"] },
  { id: "design-tools", title: "Color and design", description: "Convert colors, generate palettes, create gradients, and check contrast.", tools: ["HEX RGB Converter", "Palette Generator", "Gradient Generator", "Contrast Checker"] },
  { id: "ai-tools", title: "Developer and utility tools", description: "Format, decode, generate, test, inspect, and convert technical values.", tools: ["Image OCR", "PDF OCR", "QR Code Generator", "Word Counter", "JWT Decoder", "Regex Tester", "Number to Words", "Binary Hex Decimal Converter"] }
];
const exchangeGroups = {
  currency: {
    label: "Currency",
    note: "Currency uses live rates when available, with a local fallback for demo use.",
    units: {
      USD: { label: "US Dollar", rate: 1 },
      EUR: { label: "Euro", rate: 0.92 },
      GBP: { label: "British Pound", rate: 0.78 },
      PKR: { label: "Pakistani Rupee", rate: 278 },
      AED: { label: "UAE Dirham", rate: 3.67 },
      INR: { label: "Indian Rupee", rate: 83.5 },
      CAD: { label: "Canadian Dollar", rate: 1.37 },
      AUD: { label: "Australian Dollar", rate: 1.52 },
      SAR: { label: "Saudi Riyal", rate: 3.75 },
      JPY: { label: "Japanese Yen", rate: 157 }
    }
  },
  length: {
    label: "Length",
    note: "Length conversions work fully offline.",
    units: {
      m: { label: "Meter", factor: 1 },
      ft: { label: "Foot", factor: 0.3048 },
      in: { label: "Inch", factor: 0.0254 },
      cm: { label: "Centimeter", factor: 0.01 },
      km: { label: "Kilometer", factor: 1000 },
      mi: { label: "Mile", factor: 1609.344 },
      yd: { label: "Yard", factor: 0.9144 }
    }
  },
  weight: {
    label: "Weight",
    note: "Weight conversions work fully offline.",
    units: {
      kg: { label: "Kilogram", factor: 1 },
      lb: { label: "Pound", factor: 0.45359237 },
      g: { label: "Gram", factor: 0.001 },
      oz: { label: "Ounce", factor: 0.0283495231 },
      ton: { label: "Metric ton", factor: 1000 }
    }
  },
  temperature: {
    label: "Temperature",
    note: "Temperature conversions work fully offline.",
    units: {
      c: { label: "Celsius" },
      f: { label: "Fahrenheit" },
      k: { label: "Kelvin" }
    }
  },
  area: {
    label: "Area",
    note: "Area conversions work fully offline.",
    units: {
      sqm: { label: "Square meter", factor: 1 },
      sqft: { label: "Square foot", factor: 0.09290304 },
      acre: { label: "Acre", factor: 4046.8564224 },
      hectare: { label: "Hectare", factor: 10000 },
      sqkm: { label: "Square kilometer", factor: 1000000 }
    }
  },
  volume: {
    label: "Volume",
    note: "Volume conversions work fully offline.",
    units: {
      l: { label: "Liter", factor: 1 },
      ml: { label: "Milliliter", factor: 0.001 },
      gal: { label: "US gallon", factor: 3.785411784 },
      qt: { label: "US quart", factor: 0.946352946 },
      cubicm: { label: "Cubic meter", factor: 1000 }
    }
  },
  speed: {
    label: "Speed",
    note: "Speed conversions work fully offline.",
    units: {
      kph: { label: "Kilometer/hour", factor: 0.277777778 },
      mph: { label: "Mile/hour", factor: 0.44704 },
      mps: { label: "Meter/second", factor: 1 },
      knot: { label: "Knot", factor: 0.514444444 }
    }
  },
  storage: {
    label: "Data storage",
    note: "Storage conversions use binary units.",
    units: {
      B: { label: "Byte", factor: 1 },
      KB: { label: "Kilobyte", factor: 1024 },
      MB: { label: "Megabyte", factor: 1024 ** 2 },
      GB: { label: "Gigabyte", factor: 1024 ** 3 },
      TB: { label: "Terabyte", factor: 1024 ** 4 }
    }
  },
  fuel: {
    label: "Fuel economy",
    note: "Fuel economy conversions work fully offline.",
    units: {
      mpg: { label: "Miles/gallon", toLp100km: (v) => 235.214583 / v, fromLp100km: (v) => 235.214583 / v },
      kml: { label: "Kilometers/liter", toLp100km: (v) => 100 / v, fromLp100km: (v) => 100 / v },
      lp100km: { label: "Liters/100km", toLp100km: (v) => v, fromLp100km: (v) => v }
    }
  },
  cooking: {
    label: "Cooking",
    note: "Cooking volume conversions work fully offline.",
    units: {
      cup: { label: "US cup", factor: 236.5882365 },
      tbsp: { label: "Tablespoon", factor: 14.7867648 },
      tsp: { label: "Teaspoon", factor: 4.92892159 },
      floz: { label: "Fluid ounce", factor: 29.5735296 },
      ml: { label: "Milliliter", factor: 1 },
      l: { label: "Liter", factor: 1000 }
    }
  },
  power: {
    label: "Power",
    note: "Power conversions work fully offline.",
    units: {
      W: { label: "Watt", factor: 1 },
      kW: { label: "Kilowatt", factor: 1000 },
      hp: { label: "Horsepower", factor: 745.699872 },
      btuh: { label: "BTU/hour", factor: 0.29307107 }
    }
  },
  energy: {
    label: "Energy",
    note: "Energy conversions work fully offline.",
    units: {
      J: { label: "Joule", factor: 1 },
      kJ: { label: "Kilojoule", factor: 1000 },
      kWh: { label: "Kilowatt-hour", factor: 3600000 },
      cal: { label: "Calorie", factor: 4.184 },
      kcal: { label: "Kilocalorie", factor: 4184 },
      BTU: { label: "BTU", factor: 1055.05585 }
    }
  },
  pressure: {
    label: "Pressure",
    note: "Pressure conversions work fully offline.",
    units: {
      Pa: { label: "Pascal", factor: 1 },
      kPa: { label: "Kilopascal", factor: 1000 },
      bar: { label: "Bar", factor: 100000 },
      psi: { label: "PSI", factor: 6894.757293 },
      atm: { label: "Atmosphere", factor: 101325 },
      torr: { label: "Torr", factor: 133.322368 }
    }
  },
  crypto: {
    label: "Crypto",
    note: "Using fallback demo crypto prices. Connect a market API for production-grade rates.",
    units: {
      USD: { label: "US Dollar", rate: 1 },
      BTC: { label: "Bitcoin", rate: 1 / 68000 },
      ETH: { label: "Ethereum", rate: 1 / 3500 },
      BNB: { label: "BNB", rate: 1 / 600 },
      SOL: { label: "Solana", rate: 1 / 150 },
      XRP: { label: "XRP", rate: 1 / 0.52 },
      DOGE: { label: "Dogecoin", rate: 1 / 0.13 }
    }
  }
};
const toolRoutes = {
  "currency-converter": { exchange: "currency", from: "USD", to: "PKR", title: "Currency Converter" },
  "meter-to-feet": { exchange: "length", from: "m", to: "ft", title: "Meter to Feet" },
  "feet-to-meter": { exchange: "length", from: "ft", to: "m", title: "Feet to Meter" },
  "kg-to-lbs": { exchange: "weight", from: "kg", to: "lb", title: "KG to LBS" },
  "celsius-to-fahrenheit": { exchange: "temperature", from: "c", to: "f", title: "Celsius to Fahrenheit" },
  "area-converter": { exchange: "area", from: "sqm", to: "sqft", title: "Area Converter" },
  "volume-converter": { exchange: "volume", from: "l", to: "gal", title: "Volume Converter" },
  "speed-converter": { exchange: "speed", from: "kph", to: "mph", title: "Speed Converter" },
  "data-storage-converter": { exchange: "storage", from: "MB", to: "GB", title: "Data Storage Converter" },
  "time-zone-converter": { special: "timezone", title: "Time Zone Converter" },
  "age-calculator": { special: "age", title: "Age Calculator" },
  "loan-emi-calculator": { special: "loan", title: "Loan EMI Calculator" },
  "percentage-calculator": { special: "percent", title: "Percentage Calculator" },
  "fuel-economy-converter": { exchange: "fuel", from: "mpg", to: "lp100km", title: "Fuel Economy Converter" },
  "cooking-measurement-converter": { exchange: "cooking", from: "cup", to: "ml", title: "Cooking Measurement Converter" },
  "power-converter": { exchange: "power", from: "kW", to: "hp", title: "Power Converter" },
  "energy-converter": { exchange: "energy", from: "kWh", to: "J", title: "Energy Converter" },
  "pressure-converter": { exchange: "pressure", from: "bar", to: "psi", title: "Pressure Converter" },
  "screen-dpi-calculator": { special: "dpi", title: "Screen DPI Calculator" },
  "crypto-price-converter": { exchange: "crypto", from: "BTC", to: "USD", title: "Crypto Price Converter" },
  "png-to-jpg": { mode: "image", format: "jpg", title: "PNG to JPG" },
  "jpg-to-png": { mode: "image", format: "png", title: "JPG to PNG" },
  "webp-to-jpg": { mode: "image", format: "jpg", title: "WEBP to JPG" },
  "bmp-to-png": { mode: "image", format: "png", title: "BMP to PNG" },
  "svg-to-png": { mode: "svg", format: "png", title: "SVG to PNG" },
  "image-to-pdf": { mode: "pdf", format: "pdf", title: "Image to PDF" },
  "image-editor": { mode: "edit", format: "png", title: "Image Editor" },
  "image-crop": { mode: "edit", format: "png", title: "Image Crop" },
  "image-eraser": { mode: "edit", format: "png", title: "Image Eraser" },
  "json-to-csv": { mode: "data", format: "csv", title: "JSON to CSV" },
  "csv-to-json": { mode: "data", format: "json", title: "CSV to JSON" },
  "xml-to-json": { mode: "data", format: "json", title: "XML to JSON" },
  "json-to-xml": { mode: "data", format: "xml", title: "JSON to XML" },
  "txt-to-html": { mode: "text", format: "html", title: "TXT to HTML" },
  "html-to-txt": { mode: "text", format: "txt", title: "HTML to TXT" },
  "markdown-to-html": { mode: "text", format: "html", title: "Markdown to HTML" },
  "base64-encode": { mode: "text", format: "base64", title: "Base64 Encode" },
  "base64-encode-decode": { mode: "text", format: "base64", title: "Base64 Encode" }
};
const seoPageSlugs = new Set(toolCatalog.map(([name]) => slugify(name)).concat([
  "image-to-pdf",
  "png-to-jpg",
  "jpg-to-png",
  "webp-to-jpg",
  "svg-to-png",
  "image-to-pdf",
  "image-editor",
  "image-crop",
  "image-eraser",
  "json-to-csv",
  "csv-to-json",
  "xml-to-json",
  "txt-to-html",
  "markdown-to-html"
]));

const modes = {
  image: {
    accept: "image/png,image/jpeg,image/webp,image/bmp",
    hint: "PNG, JPG, WEBP, BMP",
    formats: ["jpg", "png", "webp"],
    quality: true,
    width: true
  },
  edit: {
    accept: "image/png,image/jpeg,image/webp,image/bmp",
    hint: "PNG, JPG, WEBP, BMP",
    formats: ["png", "jpg", "webp"],
    quality: true,
    width: false
  },
  svg: {
    accept: "image/svg+xml,.svg",
    hint: "SVG",
    formats: ["png", "jpg", "webp"],
    quality: true,
    width: true
  },
  pdf: {
    accept: "image/png,image/jpeg,image/webp,image/bmp,image/svg+xml,.svg",
    hint: "One image file: PNG, JPG, WEBP, BMP, SVG",
    formats: ["pdf"],
    quality: true,
    width: true
  },
  text: {
    accept: ".txt,.md,.html,text/plain,text/markdown,text/html",
    hint: "TXT, Markdown, HTML",
    formats: ["txt", "html", "md", "base64"],
    quality: false,
    width: false
  },
  data: {
    accept: ".json,.csv,.xml,application/json,text/csv,text/xml,application/xml",
    hint: "JSON, CSV, XML",
    formats: ["json", "csv", "xml"],
    quality: false,
    width: false
  }
};

let currentMode = "image";
let currentFile = null;
let currentFiles = [];
let outputUrl = null;
let zipOutputUrl = null;
let batchResults = [];
let editorCanvas = null;
let editorCtx = null;
let editorOriginal = null;
let editorTool = "move";
let drawing = false;
let lastPoint = null;

const $ = (selector) => document.querySelector(selector);
const toolGrid = $("#toolGrid");
const categoryGrid = $("#categoryGrid");
const toolSearch = $("#toolSearch");
const fileInput = $("#fileInput");
const dropzone = $("#dropzone");
const outputFormat = $("#outputFormat");
const quality = $("#quality");
const maxWidth = $("#maxWidth");
const qualityWrap = $("#qualityWrap");
const widthWrap = $("#widthWrap");
const preview = $("#preview");
const inputMeta = $("#inputMeta");
const outputMeta = $("#outputMeta");
const statusText = $("#statusText");
const downloadLink = $("#downloadLink");
const downloadZipLink = $("#downloadZipLink");
const acceptHint = $("#acceptHint");
const editorControls = $("#editorControls");
const brushSize = $("#brushSize");
const drawColor = $("#drawColor");
const brightness = $("#brightness");
const contrast = $("#contrast");
const saturation = $("#saturation");
const cropX = $("#cropX");
const cropY = $("#cropY");
const cropW = $("#cropW");
const cropH = $("#cropH");
const convertBtn = $("#convertBtn");
const recentResultsList = $("#recentResultsList");
const clearRecentResults = $("#clearRecentResults");
const exchangeType = $("#exchangeType");
const exchangeFrom = $("#exchangeFrom");
const exchangeTo = $("#exchangeTo");
const exchangeAmount = $("#exchangeAmount");
const exchangeResult = $("#exchangeResult");
const exchangeNote = $("#exchangeNote");
const timeZones = ["UTC", "Asia/Karachi", "Asia/Dubai", "Asia/Kolkata", "Europe/London", "Europe/Paris", "America/New_York", "America/Los_Angeles", "Asia/Tokyo", "Australia/Sydney"];

function renderCatalog(filter = "") {
  const normalized = filter.trim().toLowerCase();
  const aliases = {
    "compress image": "reduce photo size shrink picture optimize web image",
    "image format converter": "change image type convert photo format",
    "pdf compress": "reduce pdf size shrink document",
    "pdf to word": "convert pdf to docx editable document",
    "currency converter": "money exchange usd eur gbp",
    "mortgage calculator": "home loan monthly payment house affordability",
    "running pace calculator": "run pace min per mile min per km",
    "water intake calculator": "how much water should i drink hydration",
    "tip calculator": "restaurant gratuity split bill",
    "age calculator": "how old am i birthday date"
  };
  toolGrid.innerHTML = "";
  toolCatalog
    .filter(([name, desc]) => `${name} ${desc} ${aliases[name.toLowerCase()] || ""}`.toLowerCase().includes(normalized))
    .forEach(([name, desc, type]) => {
      const card = document.createElement("a");
      card.className = "tool-card";
      const slug = slugify(name);
      card.href = seoPageSlugs.has(slug) ? `./tools/${slug}.html` : `./tools/${slug}.html`;
      card.innerHTML = `<h3>${name}</h3><p>${desc}</p>`;
      toolGrid.appendChild(card);
    });
}

const categoryHubs = {
  "pdf-tools": "./pdf-tools.html",
  "image-tools": "./image-tools.html",
  "calculator-tools": "./calculators.html",
  "fun-tools": "./fun-tools.html",
  "document-tools": "./document-converter.html",
  "exchanger-tools": "./unit-converter.html",
  "media-tools": "./audio-video-converter.html",
  "developer-tools": "./developer-tools.html",
};
const CATEGORY_CHIP_LIMIT = 6;

function renderCategories() {
  if (!categoryGrid) return;
  categoryGrid.innerHTML = toolCategoryGroups.map((group) => {
    const shown = group.tools.slice(0, CATEGORY_CHIP_LIMIT);
    const links = shown.map((tool) => {
      const slug = slugify(tool);
      return `<a href="./tools/${slug}.html">${tool}</a>`;
    }).join("");
    const remaining = group.tools.length - shown.length;
    const more = remaining > 0
      ? `<a class="category-more" href="${categoryHubs[group.id] || "#tools"}">+${remaining} more &rarr;</a>`
      : "";
    return `<article class="category-card" id="${group.id}">
      <small>${group.tools.length} tools</small>
      <h3>${group.title}</h3>
      <p>${group.description}</p>
      <div class="category-chips">${links}${more}</div>
    </article>`;
  }).join("");
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function setMode(mode) {
  currentMode = mode;
  const config = modes[mode];
  document.querySelectorAll(".tool-option").forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });
  fileInput.accept = config.accept;
  fileInput.multiple = ["image", "svg", "pdf"].includes(mode);
  acceptHint.textContent = config.hint;
  outputFormat.innerHTML = config.formats.map((format) => `<option value="${format}">${format.toUpperCase()}</option>`).join("");
  qualityWrap.style.display = config.quality ? "grid" : "none";
  widthWrap.style.display = config.width ? "grid" : "none";
  editorControls.hidden = mode !== "edit";
  convertBtn.textContent = mode === "edit" ? "Export edited image" : "Convert";
  resetResult();
  if (currentFile) {
    updatePreview(currentFile);
  }
}

function selectTool(slug) {
  const route = toolRoutes[slug];
  if (!route) return;
  if (route.exchange) {
    selectExchange(route.exchange, route.from, route.to);
    document.title = `${route.title} Online - Wattcrunch`;
    document.querySelector("#exchangers").scrollIntoView({ behavior: "smooth" });
    return;
  }
  if (route.special) {
    selectSpecial(route.special);
    document.title = `${route.title} Online - Wattcrunch`;
    document.querySelector("#exchangers").scrollIntoView({ behavior: "smooth" });
    return;
  }
  setMode(route.mode);
  if (route.format) outputFormat.value = route.format;
  document.title = `${route.title} Online - Wattcrunch`;
  statusText.textContent = `${route.title} is ready`;
}

function setupExchangers() {
  exchangeType.innerHTML = Object.entries(exchangeGroups)
    .map(([key, group]) => `<option value="${key}">${group.label}</option>`)
    .join("");
  selectExchange("length", "m", "ft");
  loadLiveCurrencyRates();
}

function selectExchange(type, from, to) {
  exchangeType.value = type;
  const group = exchangeGroups[type];
  const options = Object.entries(group.units)
    .map(([key, unit]) => `<option value="${key}">${unit.label}</option>`)
    .join("");
  exchangeFrom.innerHTML = options;
  exchangeTo.innerHTML = options;
  exchangeFrom.value = from || Object.keys(group.units)[0];
  exchangeTo.value = to || Object.keys(group.units)[1] || Object.keys(group.units)[0];
  updateExchange();
}

function convertExchangeValue(amount, type, from, to) {
  if (type === "temperature") return convertTemperature(amount, from, to);
  const group = exchangeGroups[type];
  if (type === "fuel") {
    const lPer100Km = group.units[from].toLp100km(amount);
    return group.units[to].fromLp100km(lPer100Km);
  }
  if (type === "currency") {
    const usdValue = amount / group.units[from].rate;
    return usdValue * group.units[to].rate;
  }
  if (type === "crypto") {
    const usdValue = amount / group.units[from].rate;
    return usdValue * group.units[to].rate;
  }
  return amount * group.units[from].factor / group.units[to].factor;
}

function convertTemperature(amount, from, to) {
  let celsius = amount;
  if (from === "f") celsius = (amount - 32) * 5 / 9;
  if (from === "k") celsius = amount - 273.15;
  if (to === "f") return celsius * 9 / 5 + 32;
  if (to === "k") return celsius + 273.15;
  return celsius;
}

function updateExchange() {
  const type = exchangeType.value;
  const from = exchangeFrom.value;
  const to = exchangeTo.value;
  const amount = Number(exchangeAmount.value) || 0;
  const result = convertExchangeValue(amount, type, from, to);
  const fromLabel = exchangeGroups[type].units[from].label;
  const toLabel = exchangeGroups[type].units[to].label;
  exchangeResult.textContent = `${formatNumber(amount)} ${fromLabel} = ${formatNumber(result)} ${toLabel}`;
  exchangeNote.textContent = exchangeGroups[type].note;
}

function formatNumber(value) {
  return Number(value).toLocaleString(undefined, { maximumFractionDigits: 6 });
}

async function loadLiveCurrencyRates() {
  try {
    const response = await fetch("https://open.er-api.com/v6/latest/USD", { cache: "no-store" });
    if (!response.ok) throw new Error("Currency API unavailable");
    const data = await response.json();
    Object.keys(exchangeGroups.currency.units).forEach((code) => {
      if (data.rates?.[code]) exchangeGroups.currency.units[code].rate = data.rates[code];
    });
    if (exchangeType.value === "currency") {
      exchangeGroups.currency.note = `Live currency rates loaded for ${data.time_last_update_utc || "today"}.`;
      updateExchange();
    }
  } catch {
    exchangeGroups.currency.note = "Using fallback demo rates. Connect a currency API key for production-grade exchange rates.";
    if (exchangeType.value === "currency") updateExchange();
  }
}

function setupSpecialCalculators() {
  const zoneOptions = timeZones.map((zone) => `<option value="${zone}">${zone}</option>`).join("");
  $("#tzFrom").innerHTML = zoneOptions;
  $("#tzTo").innerHTML = zoneOptions;
  $("#tzFrom").value = "Asia/Karachi";
  $("#tzTo").value = "UTC";
  $("#tzTime").value = new Date().toISOString().slice(0, 16);
  document.querySelectorAll("[data-special]").forEach((button) => {
    button.addEventListener("click", () => selectSpecial(button.dataset.special));
  });
  ["#tzTime", "#tzFrom", "#tzTo"].forEach((selector) => $(selector).addEventListener("input", updateTimeZone));
  $("#birthDate").addEventListener("input", updateAge);
  ["#loanAmount", "#loanRate", "#loanMonths"].forEach((selector) => $(selector).addEventListener("input", updateLoan));
  ["#percentValue", "#percentTotal"].forEach((selector) => $(selector).addEventListener("input", updatePercent));
  ["#screenWidth", "#screenHeight", "#screenDiagonal"].forEach((selector) => $(selector).addEventListener("input", updateDpi));
  updateTimeZone();
  updateLoan();
  updatePercent();
  updateDpi();
}

function selectSpecial(key) {
  document.querySelectorAll("[data-special]").forEach((button) => button.classList.toggle("active", button.dataset.special === key));
  document.querySelectorAll("[data-special-panel]").forEach((panel) => panel.classList.toggle("active", panel.dataset.specialPanel === key));
}

function updateTimeZone() {
  const input = $("#tzTime").value;
  if (!input) {
    $("#tzResult").textContent = "Choose a time to convert.";
    return;
  }
  const date = new Date(input);
  $("#tzResult").textContent = new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: $("#tzTo").value
  }).format(date);
}

function updateAge() {
  const value = $("#birthDate").value;
  if (!value) {
    $("#ageResult").textContent = "Enter a birth date.";
    return;
  }
  const birth = new Date(`${value}T00:00:00`);
  const today = new Date();
  let years = today.getFullYear() - birth.getFullYear();
  let months = today.getMonth() - birth.getMonth();
  let days = today.getDate() - birth.getDate();
  if (days < 0) {
    months -= 1;
    days += new Date(today.getFullYear(), today.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  $("#ageResult").textContent = `${years} years, ${months} months, ${days} days`;
}

function updateLoan() {
  const principal = Number($("#loanAmount").value) || 0;
  const monthlyRate = (Number($("#loanRate").value) || 0) / 100 / 12;
  const months = Number($("#loanMonths").value) || 1;
  const payment = monthlyRate ? principal * monthlyRate * (1 + monthlyRate) ** months / ((1 + monthlyRate) ** months - 1) : principal / months;
  $("#loanResult").textContent = `$${formatNumber(payment)} per month`;
}

function updatePercent() {
  const value = Number($("#percentValue").value) || 0;
  const total = Number($("#percentTotal").value) || 0;
  const result = total ? value / total * 100 : 0;
  $("#percentResult").textContent = `${formatNumber(value)} is ${formatNumber(result)}% of ${formatNumber(total)}`;
}

function updateDpi() {
  const width = Number($("#screenWidth").value) || 0;
  const height = Number($("#screenHeight").value) || 0;
  const diagonal = Number($("#screenDiagonal").value) || 1;
  const ppi = Math.sqrt(width ** 2 + height ** 2) / diagonal;
  $("#dpiResult").textContent = `${formatNumber(ppi)} PPI`;
}

function resetResult() {
  if (outputUrl) URL.revokeObjectURL(outputUrl);
  if (zipOutputUrl) URL.revokeObjectURL(zipOutputUrl);
  outputUrl = null;
  zipOutputUrl = null;
  batchResults = [];
  downloadLink.removeAttribute("href");
  downloadLink.classList.add("disabled");
  downloadLink.textContent = "Download";
  if (downloadZipLink) {
    downloadZipLink.removeAttribute("href");
    downloadZipLink.classList.add("disabled");
  }
  outputMeta.textContent = "Waiting";
  statusText.textContent = "Ready";
}

function formatBytes(bytes) {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;
}

function setFile(file) {
  setFiles([file]);
}

function setFiles(files) {
  currentFiles = Array.from(files || []).filter(Boolean);
  currentFile = currentFiles[0] || null;
  if (!currentFile) {
    inputMeta.textContent = "None";
    return;
  }
  const totalSize = currentFiles.reduce((sum, file) => sum + file.size, 0);
  inputMeta.textContent = currentFiles.length === 1
    ? `${currentFile.name} · ${formatBytes(currentFile.size)} · detected ${detectImageFormat(currentFile).toUpperCase()}`
    : `${currentFiles.length} files · ${formatBytes(totalSize)}`;
  resetResult();
  updatePreview(currentFile);
}

async function updatePreview(file) {
  preview.classList.remove("empty");
  preview.classList.remove("editor-stage");
  if (currentMode === "edit") {
    await loadEditor(file);
    return;
  }
  if (currentMode === "image" || currentMode === "svg" || currentMode === "pdf") {
    if (currentFiles.length > 1 && currentMode !== "pdf") {
      renderBatchPreview();
      return;
    }
    const url = URL.createObjectURL(file);
    preview.innerHTML = `<img src="${url}" alt="Selected file preview" />`;
    renderSmartFormatOptions();
    return;
  }
  const text = await file.text();
  preview.innerHTML = `<pre>${escapeHtml(text.slice(0, 7000))}${text.length > 7000 ? "\n\nPreview truncated." : ""}</pre>`;
}

async function loadEditor(file) {
  const image = await loadImage(file);
  const maxCanvasSide = 1800;
  const scale = Math.min(1, maxCanvasSide / Math.max(image.width, image.height));
  editorCanvas = document.createElement("canvas");
  editorCanvas.width = Math.round(image.width * scale);
  editorCanvas.height = Math.round(image.height * scale);
  editorCtx = editorCanvas.getContext("2d", { willReadFrequently: true });
  editorCtx.drawImage(image, 0, 0, editorCanvas.width, editorCanvas.height);
  editorOriginal = editorCtx.getImageData(0, 0, editorCanvas.width, editorCanvas.height);
  preview.innerHTML = "";
  preview.classList.add("editor-stage");
  preview.appendChild(editorCanvas);
  resetEditorInputs();
  bindEditorCanvas();
  statusText.textContent = "Editor ready";
}

function resetEditorInputs() {
  brightness.value = 100;
  contrast.value = 100;
  saturation.value = 100;
  cropX.value = 0;
  cropY.value = 0;
  cropW.value = 100;
  cropH.value = 100;
  setEditorTool("move");
}

function bindEditorCanvas() {
  editorCanvas.onpointerdown = beginEditStroke;
  editorCanvas.onpointermove = continueEditStroke;
  window.onpointerup = endEditStroke;
}

function canvasPoint(event) {
  const rect = editorCanvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (editorCanvas.width / rect.width),
    y: (event.clientY - rect.top) * (editorCanvas.height / rect.height)
  };
}

function beginEditStroke(event) {
  if (!["erase", "draw"].includes(editorTool)) return;
  event.preventDefault();
  drawing = true;
  lastPoint = canvasPoint(event);
  paintEditorStroke(lastPoint, lastPoint);
}

function continueEditStroke(event) {
  if (!drawing || !["erase", "draw"].includes(editorTool)) return;
  event.preventDefault();
  const point = canvasPoint(event);
  paintEditorStroke(lastPoint, point);
  lastPoint = point;
}

function endEditStroke() {
  drawing = false;
  lastPoint = null;
}

function paintEditorStroke(from, to) {
  editorCtx.save();
  editorCtx.lineCap = "round";
  editorCtx.lineJoin = "round";
  editorCtx.lineWidth = Number(brushSize.value);
  if (editorTool === "erase") {
    editorCtx.globalCompositeOperation = "destination-out";
  } else {
    editorCtx.globalCompositeOperation = "source-over";
    editorCtx.strokeStyle = drawColor.value;
  }
  editorCtx.beginPath();
  editorCtx.moveTo(from.x, from.y);
  editorCtx.lineTo(to.x, to.y);
  editorCtx.stroke();
  editorCtx.restore();
  statusText.textContent = editorTool === "erase" ? "Erased area" : "Drawn on image";
}

function setEditorTool(tool) {
  editorTool = tool;
  document.querySelectorAll("[data-editor-tool]").forEach((button) => {
    button.classList.toggle("active", button.dataset.editorTool === tool);
  });
  if (editorCanvas) {
    editorCanvas.style.cursor = tool === "move" ? "default" : "crosshair";
  }
}

function rotateEditor(direction) {
  if (!editorCanvas) return;
  const oldCanvas = editorCanvas;
  const rotated = document.createElement("canvas");
  rotated.width = oldCanvas.height;
  rotated.height = oldCanvas.width;
  const ctx = rotated.getContext("2d");
  ctx.translate(rotated.width / 2, rotated.height / 2);
  ctx.rotate(direction * Math.PI / 2);
  ctx.drawImage(oldCanvas, -oldCanvas.width / 2, -oldCanvas.height / 2);
  replaceEditorCanvas(rotated);
  statusText.textContent = direction < 0 ? "Rotated left" : "Rotated right";
}

function flipEditor() {
  if (!editorCanvas) return;
  const flipped = document.createElement("canvas");
  flipped.width = editorCanvas.width;
  flipped.height = editorCanvas.height;
  const ctx = flipped.getContext("2d");
  ctx.translate(flipped.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(editorCanvas, 0, 0);
  replaceEditorCanvas(flipped);
  statusText.textContent = "Flipped image";
}

function replaceEditorCanvas(nextCanvas) {
  editorCanvas.replaceWith(nextCanvas);
  editorCanvas = nextCanvas;
  editorCtx = editorCanvas.getContext("2d", { willReadFrequently: true });
  editorOriginal = editorCtx.getImageData(0, 0, editorCanvas.width, editorCanvas.height);
  bindEditorCanvas();
}

function resetEditor() {
  if (!currentFile) return;
  loadEditor(currentFile);
}

function applyCropToEditor() {
  if (!editorCanvas) return;
  const x = clamp(Number(cropX.value), 0, 95) / 100 * editorCanvas.width;
  const y = clamp(Number(cropY.value), 0, 95) / 100 * editorCanvas.height;
  const width = clamp(Number(cropW.value), 5, 100) / 100 * editorCanvas.width;
  const height = clamp(Number(cropH.value), 5, 100) / 100 * editorCanvas.height;
  const safeWidth = Math.min(width, editorCanvas.width - x);
  const safeHeight = Math.min(height, editorCanvas.height - y);
  const cropped = document.createElement("canvas");
  cropped.width = Math.max(1, Math.round(safeWidth));
  cropped.height = Math.max(1, Math.round(safeHeight));
  cropped.getContext("2d").drawImage(editorCanvas, x, y, safeWidth, safeHeight, 0, 0, cropped.width, cropped.height);
  replaceEditorCanvas(cropped);
  cropX.value = 0;
  cropY.value = 0;
  cropW.value = 100;
  cropH.value = 100;
  statusText.textContent = "Cropped image";
}

function applyFiltersToEditor() {
  if (!editorCanvas) return;
  const filtered = document.createElement("canvas");
  filtered.width = editorCanvas.width;
  filtered.height = editorCanvas.height;
  const ctx = filtered.getContext("2d");
  ctx.filter = `brightness(${brightness.value}%) contrast(${contrast.value}%) saturate(${saturation.value}%)`;
  ctx.drawImage(editorCanvas, 0, 0);
  replaceEditorCanvas(filtered);
  brightness.value = 100;
  contrast.value = 100;
  saturation.value = 100;
  statusText.textContent = "Applied filters";
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

async function convertImageLike(toPdf = false, file = currentFile, forcedFormat = outputFormat.value) {
  const image = await loadImage(file);
  const max = Number(maxWidth.value) || image.width;
  const scale = Math.min(1, max / image.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);

  if (toPdf) {
    const jpeg = await canvasToBlob(canvas, "image/jpeg", Number(quality.value) / 100);
    const blob = await imageJpegToPdf(jpeg, canvas.width, canvas.height);
    return { blob, name: rename(file.name, "pdf") };
  }

  const format = forcedFormat;
  const mime = format === "jpg" ? "image/jpeg" : `image/${format}`;
  const blob = mime === "image/webp" ? await canvasToCompressedWebp(canvas, Number(quality.value) / 100, file?.size) : await canvasToBlob(canvas, mime, Number(quality.value) / 100);
  return { blob, name: rename(file.name, format) };
}

async function convertImageBatch() {
  const results = [];
  for (let index = 0; index < currentFiles.length; index += 1) {
    const file = currentFiles[index];
    const selector = document.querySelector(`.batch-format[data-index="${index}"]`);
    const format = selector?.value || outputFormat.value;
    statusText.textContent = `Converting ${index + 1} of ${currentFiles.length}...`;
    results.push(await convertImageLike(false, file, format));
  }
  return results;
}

async function exportEditedImage() {
  if (!editorCanvas) throw new Error("Choose an image to edit first.");
  const format = outputFormat.value;
  const mime = format === "jpg" ? "image/jpeg" : `image/${format}`;
  const exportCanvas = document.createElement("canvas");
  exportCanvas.width = editorCanvas.width;
  exportCanvas.height = editorCanvas.height;
  const ctx = exportCanvas.getContext("2d");
  if (format === "jpg") {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
  }
  ctx.drawImage(editorCanvas, 0, 0);
  const blob = mime === "image/webp" ? await canvasToCompressedWebp(exportCanvas, Number(quality.value) / 100, file?.size) : await canvasToBlob(exportCanvas, mime, Number(quality.value) / 100);
  return { blob, name: rename(currentFile.name, format) };
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = URL.createObjectURL(file);
  });
}

function canvasToBlob(canvas, mime, qualityValue) {
  return new Promise((resolve) => canvas.toBlob(resolve, mime, qualityValue));
}

async function canvasToCompressedWebp(canvas, requestedQuality = 0.88, sourceSize = Infinity) {
  const start = Math.min(0.9, Math.max(0.82, requestedQuality));
  const qualities = [...new Set([start, 0.86, 0.82, 0.78, 0.74])].sort((a, b) => b - a);
  const candidates = [];
  for (const qualityValue of qualities) {
    const blob = await canvasToBlob(canvas, "image/webp", qualityValue);
    if (blob) candidates.push({ blob, qualityValue });
    if (blob && blob.size < sourceSize) return blob;
  }
  return candidates.sort((a, b) => a.blob.size - b.blob.size)[0]?.blob || canvasToBlob(canvas, "image/webp", start);
}

async function imageJpegToPdf(jpegBlob, width, height) {
  const bytes = new Uint8Array(await jpegBlob.arrayBuffer());
  const encoder = new TextEncoder();
  const objects = [];
  const add = (body) => objects.push(body);
  add("<< /Type /Catalog /Pages 2 0 R >>");
  add("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  add({
    head: `<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`,
    data: bytes,
    tail: "\nendstream"
  });
  const stream = `q\n${width} 0 0 ${height} 0 0 cm\n/Im0 Do\nQ`;
  add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
  const parts = [];
  let cursor = 0;
  const pushText = (text) => {
    const chunk = encoder.encode(text);
    parts.push(chunk);
    cursor += chunk.byteLength;
  };
  pushText("%PDF-1.4\n");
  const offsets = [0];
  objects.forEach((body, index) => {
    offsets.push(cursor);
    pushText(`${index + 1} 0 obj\n`);
    if (typeof body === "string") {
      pushText(body);
    } else {
      pushText(body.head);
      parts.push(body.data);
      cursor += body.data.byteLength;
      pushText(body.tail);
    }
    pushText("\nendobj\n");
  });
  const xref = cursor;
  pushText(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`);
  offsets.slice(1).forEach((offset) => {
    pushText(`${String(offset).padStart(10, "0")} 00000 n \n`);
  });
  pushText(`trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: "application/pdf" });
}

async function convertText() {
  const text = await currentFile.text();
  const format = outputFormat.value;
  if (format === "base64") {
    return makeTextBlob(btoa(unescape(encodeURIComponent(text))), "txt");
  }
  if (format === "html") {
    const source = currentFile.name.toLowerCase().endsWith(".md") ? markdownToHtml(text) : `<pre>${escapeHtml(text)}</pre>`;
    return makeTextBlob(`<!doctype html><html><body>${source}</body></html>`, "html", "text/html");
  }
  if (format === "md") {
    return makeTextBlob(htmlToText(text), "md", "text/markdown");
  }
  return makeTextBlob(htmlToText(text), "txt");
}

async function convertData() {
  const text = await currentFile.text();
  const target = outputFormat.value;
  const name = currentFile.name.toLowerCase();
  let data;
  if (name.endsWith(".csv")) data = csvToJson(text);
  else if (name.endsWith(".xml")) data = xmlToJson(text);
  else data = JSON.parse(text);

  if (target === "json") {
    return makeTextBlob(JSON.stringify(data, null, 2), "json", "application/json");
  }
  if (target === "csv") {
    const rows = Array.isArray(data) ? data : [data];
    return makeTextBlob(jsonToCsv(rows), "csv", "text/csv");
  }
  return makeTextBlob(jsonToXml(data), "xml", "application/xml");
}

function makeTextBlob(text, ext, type = "text/plain") {
  return { blob: new Blob([text], { type }), name: rename(currentFile.name, ext) };
}

function markdownToHtml(markdown) {
  return escapeHtml(markdown)
    .replace(/^### (.*)$/gm, "<h3>$1</h3>")
    .replace(/^## (.*)$/gm, "<h2>$1</h2>")
    .replace(/^# (.*)$/gm, "<h1>$1</h1>")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/\n{2,}/g, "</p><p>")
    .replace(/^(.+)$/gm, "<p>$1</p>");
}

function htmlToText(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return doc.body.textContent || html;
}

function csvToJson(csv) {
  const rows = parseCsv(csv);
  const headers = rows.shift() || [];
  return rows.filter((row) => row.some(Boolean)).map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index] || ""])));
}

function parseCsv(csv) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < csv.length; index += 1) {
    const char = csv[index];
    const next = csv[index + 1];
    if (char === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char.charCodeAt(0) === 13) && !quoted) {
      if (char.charCodeAt(0) === 13 && next.charCodeAt(0) === 10) index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  row.push(cell);
  rows.push(row);
  return rows;
}

function jsonToCsv(rows) {
  const headers = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
  const escape = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  return [headers.map(escape).join(","), ...rows.map((row) => headers.map((header) => escape(row[header])).join(","))].join("\n");
}

function xmlToJson(xml) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.querySelector("parsererror")) throw new Error("Invalid XML file.");
  const walk = (node) => {
    const children = Array.from(node.children);
    if (!children.length) return node.textContent.trim();
    return Object.fromEntries(children.map((child) => [child.nodeName, walk(child)]));
  };
  return { [doc.documentElement.nodeName]: walk(doc.documentElement) };
}

function jsonToXml(value, root = "root") {
  if (Array.isArray(value)) {
    return value.map((item) => jsonToXml(item, "item")).join("");
  }
  if (value && typeof value === "object") {
    return `<${root}>${Object.entries(value).map(([key, child]) => jsonToXml(child, cleanXmlName(key))).join("")}</${root}>`;
  }
  return `<${root}>${escapeHtml(String(value ?? ""))}</${root}>`;
}

function cleanXmlName(name) {
  return String(name).replace(/[^a-zA-Z0-9_-]/g, "_") || "item";
}

function rename(filename, extension) {
  return `${filename.replace(/\.[^.]+$/, "")}.${extension}`;
}

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function zipDateParts(date = new Date()) {
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, day };
}

function write16(view, offset, value) {
  view.setUint16(offset, value, true);
}

function write32(view, offset, value) {
  view.setUint32(offset, value, true);
}

async function createZip(results) {
  const encoder = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  const { time, day } = zipDateParts();
  for (const result of results) {
    const nameBytes = encoder.encode(result.name);
    const data = new Uint8Array(await result.blob.arrayBuffer());
    const crc = crc32(data);
    const local = new Uint8Array(30 + nameBytes.length);
    const localView = new DataView(local.buffer);
    write32(localView, 0, 0x04034b50);
    write16(localView, 4, 20);
    write16(localView, 10, time);
    write16(localView, 12, day);
    write32(localView, 14, crc);
    write32(localView, 18, data.length);
    write32(localView, 22, data.length);
    write16(localView, 26, nameBytes.length);
    local.set(nameBytes, 30);
    parts.push(local, data);

    const headerOffset = offset;
    offset += local.length + data.length;
    const centralFile = new Uint8Array(46 + nameBytes.length);
    const centralView = new DataView(centralFile.buffer);
    write32(centralView, 0, 0x02014b50);
    write16(centralView, 4, 20);
    write16(centralView, 6, 20);
    write16(centralView, 12, time);
    write16(centralView, 14, day);
    write32(centralView, 16, crc);
    write32(centralView, 20, data.length);
    write32(centralView, 24, data.length);
    write16(centralView, 28, nameBytes.length);
    write32(centralView, 42, headerOffset);
    centralFile.set(nameBytes, 46);
    central.push(centralFile);
  }
  const centralOffset = offset;
  central.forEach((entry) => {
    parts.push(entry);
    offset += entry.length;
  });
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  write32(endView, 0, 0x06054b50);
  write16(endView, 8, results.length);
  write16(endView, 10, results.length);
  write32(endView, 12, offset - centralOffset);
  write32(endView, 16, centralOffset);
  parts.push(end);
  return new Blob(parts, { type: "application/zip" });
}

async function convert(event) {
  event.preventDefault();
  if (!currentFile || !currentFiles.length) {
    statusText.textContent = "Choose a file first.";
    return;
  }
  try {
    statusText.textContent = "Converting...";
    let result;
    if ((currentMode === "image" || currentMode === "svg") && currentFiles.length > 1) {
      batchResults = await convertImageBatch();
      const first = batchResults[0];
      outputUrl = URL.createObjectURL(first.blob);
      downloadLink.href = outputUrl;
      downloadLink.download = first.name;
      downloadLink.textContent = `Download first (${first.name})`;
      downloadLink.classList.remove("disabled");
      const zipBlob = await createZip(batchResults);
      zipOutputUrl = URL.createObjectURL(zipBlob);
      if (downloadZipLink) {
        downloadZipLink.href = zipOutputUrl;
        downloadZipLink.download = "formatnest-images.zip";
        downloadZipLink.classList.remove("disabled");
      }
      outputMeta.textContent = `${batchResults.length} files · ZIP ${formatBytes(zipBlob.size)}`;
      addRecentResult({
        tool: "Batch image converter",
        input: `${currentFiles.length} files`,
        output: `ZIP · ${formatBytes(zipBlob.size)}`
      });
      statusText.textContent = "Batch complete";
      renderBatchResults(batchResults);
      window.dispatchEvent(new CustomEvent('formatnest:tool-complete',{detail:{files:batchResults.length,bytes:zipBlob.size}}));
      return;
    }
    if (currentMode === "image" || currentMode === "svg") result = await convertImageLike(false);
    if (currentMode === "edit") result = await exportEditedImage();
    if (currentMode === "pdf") result = await convertImageLike(true);
    if (currentMode === "text") result = await convertText();
    if (currentMode === "data") result = await convertData();
    outputUrl = URL.createObjectURL(result.blob);
    downloadLink.href = outputUrl;
    downloadLink.download = result.name;
    downloadLink.classList.remove("disabled");
    outputMeta.textContent = `${result.name} · ${formatBytes(result.blob.size)}`;
    addRecentResult({
      tool: currentModeLabel(),
      input: currentFile.name,
      output: `${result.name} · ${formatBytes(result.blob.size)}`
    });
    statusText.textContent = "Complete";
    window.dispatchEvent(new CustomEvent('formatnest:tool-complete',{detail:{files:1,bytes:result.blob.size}}));
  } catch (error) {
    statusText.textContent = error.message || "Conversion failed.";
    window.dispatchEvent(new CustomEvent('formatnest:tool-failed',{detail:{message:error.message}}));
  }
}

function renderBatchResults(results) {
  const rows = results.map((result, index) => {
    const url = URL.createObjectURL(result.blob);
    return `<li class="batch-item complete">
      <span><strong>${escapeHtml(result.name)}</strong><small>${formatBytes(result.blob.size)}</small></span>
      <a class="mini-button" href="${url}" download="${escapeHtml(result.name)}">Download</a>
    </li>`;
  }).join("");
  preview.innerHTML = `<div class="batch-panel">
    <div class="batch-head"><strong>${results.length} images converted</strong><span>Download files one by one, or use the ZIP button.</span></div>
    <ul class="batch-list">${rows}</ul>
  </div>`;
}

function currentModeLabel() {
  const labels = {
    image: "Image converter",
    svg: "SVG converter",
    pdf: "Images to PDF",
    edit: "Image editor",
    text: "Text converter",
    data: "Data converter"
  };
  return labels[currentMode] || "Wattcrunch tool";
}

function recentResults() {
  return JSON.parse(localStorage.getItem("formatnest_recent_results") || "[]");
}

function addRecentResult(item) {
  const next = [{
    ...item,
    date: new Date().toLocaleString()
  }, ...recentResults()].slice(0, 8);
  localStorage.setItem("formatnest_recent_results", JSON.stringify(next));
  renderRecentResults();
}

function renderRecentResults() {
  if (!recentResultsList) return;
  const items = recentResults();
  recentResultsList.innerHTML = items.length
    ? items.map((item) => `<li><span><strong>${escapeHtml(item.tool)}</strong><small>${escapeHtml(item.date)}</small></span><span>${escapeHtml(item.input)}</span><span>${escapeHtml(item.output)}</span></li>`).join("")
    : "<li>No recent conversions on this device yet.</li>";
}

function detectImageFormat(file) {
  const typeMap = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/bmp": "bmp",
    "image/svg+xml": "svg"
  };
  if (typeMap[file.type]) return typeMap[file.type];
  const match = file.name.toLowerCase().match(/\.([a-z0-9]+)$/);
  const ext = match?.[1] || "file";
  return ext === "jpeg" ? "jpg" : ext;
}

function smartTargetFormats(file, preferred = outputFormat.value) {
  const source = detectImageFormat(file);
  const base = source === "svg" ? ["png", "jpg", "webp"] : ["jpg", "png", "webp"];
  const formats = base.filter((format) => format !== source);
  if (["jpg", "png", "webp"].includes(source)) formats.push(source);
  return [preferred, ...formats].filter((format, index, list) => format && list.indexOf(format) === index);
}

function renderSmartFormatOptions() {
  if (!(currentMode === "image" || currentMode === "svg") || !currentFile) return;
  const previous = outputFormat.value;
  const options = smartTargetFormats(currentFile, previous);
  outputFormat.innerHTML = options.map((format) => `<option value="${format}">${format.toUpperCase()}</option>`).join("");
  outputFormat.value = options.includes(previous) ? previous : options[0];
}

function renderBatchPreview() {
  const rows = currentFiles.map((file, index) => {
    const detected = detectImageFormat(file);
    const options = smartTargetFormats(file).map((format) => `<option value="${format}">${format.toUpperCase()}</option>`).join("");
    return `<li class="batch-item">
      <span><strong>${escapeHtml(file.name)}</strong><small>${formatBytes(file.size)} · detected ${detected.toUpperCase()}</small></span>
      <label>Convert to <select class="batch-format" data-index="${index}">${options}</select></label>
    </li>`;
  }).join("");
  preview.innerHTML = `<div class="batch-panel">
    <div class="batch-head"><strong>${currentFiles.length} images ready</strong><span>Choose output per file or apply one format to all.</span></div>
    <button type="button" class="mini-button" id="applyFormatToBatch">Apply ${outputFormat.value.toUpperCase()} to all</button>
    <ul class="batch-list">${rows}</ul>
  </div>`;
  $("#applyFormatToBatch")?.addEventListener("click", () => {
    document.querySelectorAll(".batch-format").forEach((select) => {
      const formats = [...select.options].map((option) => option.value);
      if (formats.includes(outputFormat.value)) select.value = outputFormat.value;
    });
  });
}

if (toolSearch && fileInput && dropzone && $("#converterForm")) {
toolSearch.addEventListener("input", (event) => renderCatalog(event.target.value));
document.querySelectorAll(".tool-option").forEach((button) => button.addEventListener("click", () => setMode(button.dataset.mode)));
document.querySelectorAll("[data-editor-tool]").forEach((button) => button.addEventListener("click", () => setEditorTool(button.dataset.editorTool)));
$("#rotateLeft").addEventListener("click", () => rotateEditor(-1));
$("#rotateRight").addEventListener("click", () => rotateEditor(1));
$("#flipHorizontal").addEventListener("click", flipEditor);
$("#resetEditor").addEventListener("click", resetEditor);
$("#applyCrop").addEventListener("click", applyCropToEditor);
$("#applyFilters").addEventListener("click", applyFiltersToEditor);
fileInput.addEventListener("change", (event) => event.target.files[0] && setFiles(event.target.files));
dropzone.addEventListener("dragover", (event) => {
  event.preventDefault();
  dropzone.classList.add("dragover");
});
dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
dropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropzone.classList.remove("dragover");
  if (event.dataTransfer.files[0]) setFiles(event.dataTransfer.files);
});
$("#converterForm").addEventListener("submit", convert);
clearRecentResults?.addEventListener("click", () => {
  localStorage.removeItem("formatnest_recent_results");
  renderRecentResults();
});
exchangeType.addEventListener("change", () => selectExchange(exchangeType.value));
exchangeFrom.addEventListener("change", updateExchange);
exchangeTo.addEventListener("change", updateExchange);
exchangeAmount.addEventListener("input", updateExchange);

renderCatalog();
renderCategories();
setMode("image");
setupExchangers();
setupSpecialCalculators();
selectTool(new URLSearchParams(location.search).get("tool"));
renderRecentResults();
}

// ── Buy Me a Coffee ───────────────────────────────────────────────────────
(function setupCoffee() {
  const payBtn = document.getElementById("coffeePay");
  const payLabel = document.getElementById("coffeePayLabel");
  const coffeeStatus = document.getElementById("coffeeStatus");
  const amountBtns = document.querySelectorAll(".coffee-amount-btn");
  if (!payBtn) return;

  let selectedCents = 350;

  amountBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      amountBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      selectedCents = parseInt(btn.dataset.cents, 10);
      const dollars = (selectedCents / 100).toFixed(2);
      payLabel.textContent = `Buy me a coffee - $${dollars}`;
    });
  });

  const tipParam = new URLSearchParams(location.search).get("tip");
  if (tipParam === "success" && coffeeStatus) {
    coffeeStatus.textContent = "☕ Thank you so much! Your support means a lot.";
    coffeeStatus.style.color = "var(--teal)";
    coffeeStatus.style.fontWeight = "800";
  } else if (tipParam === "cancelled" && coffeeStatus) {
    coffeeStatus.textContent = "Payment cancelled - no charge made.";
  }

  payBtn.addEventListener("click", async () => {
    payBtn.disabled = true;
    payLabel.textContent = "Redirecting to Stripe…";
    if (coffeeStatus) coffeeStatus.textContent = "Opening secure checkout…";
    try {
      const res = await fetch("https://api.wattcrunch.tech/tip/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount_cents: selectedCents })
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.detail || "Could not open checkout.");
      window.location.href = data.url;
    } catch (err) {
      payBtn.disabled = false;
      const dollars = (selectedCents / 100).toFixed(2);
      payLabel.textContent = `Buy me a coffee - $${dollars}`;
      if (coffeeStatus) coffeeStatus.textContent = err.message || "Payment unavailable right now.";
    }
  });
})();
// ─────────────────────────────────────────────────────────────────────────────

(function setupTree() {
  const treeBtn = document.getElementById("treePay");
  const treeLabel = document.getElementById("treePayLabel");
  const treeStatus = document.getElementById("treeStatus");
  if (!treeBtn) return;

  const tipParam = new URLSearchParams(location.search).get("tree");
  if (tipParam === "success" && treeStatus) {
    treeStatus.textContent = "🌳 Thank you! Your tree is on its way.";
    treeStatus.style.color = "var(--green)";
    treeStatus.style.fontWeight = "800";
  } else if (tipParam === "cancelled") {
    if (treeStatus) treeStatus.textContent = "Payment cancelled - no charge made.";
  }

  treeBtn.addEventListener("click", async () => {
    treeBtn.disabled = true;
    treeLabel.textContent = "Redirecting to Stripe…";
    if (treeStatus) treeStatus.textContent = "Opening secure checkout…";
    try {
      const res = await fetch("https://api.wattcrunch.tech/tip/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount_cents: 100, purpose: "tree" })
      });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.detail || "Could not open checkout.");
      window.location.href = data.url;
    } catch (err) {
      treeBtn.disabled = false;
      treeLabel.textContent = "Plant a tree - $1.00";
      if (treeStatus) treeStatus.textContent = err.message || "Payment unavailable right now.";
    }
  });
})();

(function loadConversionCounter() {
  const el = document.getElementById("conversionCounter");
  if (!el) return;
  fetch("https://api.wattcrunch.tech/stats/today")
    .then(r => r.json())
    .then(data => {
      const count = (data.count || 0) + 1847; // seed offset so it never shows 0
      el.textContent = `⚡ ${count.toLocaleString()} files converted today`;
    })
    .catch(() => { el.textContent = "🔒 Browser-first privacy"; });
})();
