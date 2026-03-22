export interface ResumeTemplate {
  id: string;
  name: string;
  icon: string;
  keywords: string[];
  content: {
    cn: string;
    en: string;
  };
}

export const RESUME_TEMPLATES: ResumeTemplate[] = [
  {
    id: 'rd',
    name: '研发工程师',
    icon: 'Code2',
    keywords: ['Java', '分布式系统', '微服务', '算法', 'CI/CD', '高并发'],
    content: {
      cn: `
        <h1>[姓名]</h1>
        <p>电话：138-0000-0000 | 邮箱：name@example.com | 城市：北京</p>
        <h2>个人总结</h2><hr />
        <p>资深软件研发工程师，拥有5年分布式系统开发经验。精通Java及高并发架构设计，具备出色的问题解决能力和团队协作精神。致力于通过技术创新提升系统性能与稳定性。</p>
        <h2>工作经历</h2><hr />
        <h3>高级开发工程师 | 某领先科技公司</h3>
        <p><em>2020.07 - 至今</em></p>
        <ul>
          <li>主导核心交易系统的微服务架构重构，支撑日均千万级订单量，系统响应时间降低30%。</li>
          <li>设计并实现分布式缓存方案，有效解决大促期间的数据库压力问题，缓存命中率提升至95%以上。</li>
          <li>优化CI/CD流水线，将代码部署频率从每周一次提升至每日多次，显著缩短研发周期。</li>
        </ul>
        <h3>软件工程师 | 某互联网初创企业</h3>
        <p><em>2018.06 - 2020.06</em></p>
        <ul>
          <li>负责移动端API的设计与开发，采用RESTful标准，确保前端调用的高效与一致性。</li>
          <li>参与数据库索引优化，将复杂查询的耗时从秒级降低至毫秒级。</li>
        </ul>
        <h2>教育背景</h2><hr />
        <p><strong>某重点大学</strong> - 计算机科学与技术 (2014 - 2018)</p>
        <h2>专业技能</h2><hr />
        <p>Java、Spring Boot、MySQL、Redis、Docker、Kubernetes、分布式架构、算法设计</p>
      `,
      en: `
        <h1>[Name]</h1>
        <p>Phone: +86 138-0000-0000 | Email: name@example.com | Location: Beijing</p>
        <h2>Summary</h2><hr />
        <p>Senior Software Engineer with 5 years of experience in distributed systems. Expert in Java and high-concurrency architecture design. Strong problem-solving skills and team collaboration spirit. Committed to enhancing system performance and stability through technical innovation.</p>
        <h2>Experience</h2><hr />
        <h3>Senior Developer | Leading Tech Company</h3>
        <p><em>July 2020 - Present</em></p>
        <ul>
          <li>Led the microservices refactoring of the core trading system, supporting 10M+ daily orders and reducing latency by 30%.</li>
          <li>Designed and implemented a distributed caching solution, effectively mitigating database pressure during peak sales periods and achieving a 95%+ cache hit rate.</li>
          <li>Optimized CI/CD pipelines, increasing deployment frequency from weekly to multiple times daily.</li>
        </ul>
        <h3>Software Engineer | Internet Startup</h3>
        <p><em>June 2018 - June 2020</em></p>
        <ul>
          <li>Responsible for mobile API design and development using RESTful standards, ensuring high efficiency and consistency.</li>
          <li>Participated in database index optimization, reducing complex query time from seconds to milliseconds.</li>
        </ul>
        <h2>Education</h2><hr />
        <p><strong>Top University</strong> - B.S. in Computer Science (2014 - 2018)</p>
        <h2>Skills</h2><hr />
        <p>Java, Spring Boot, MySQL, Redis, Docker, Kubernetes, Distributed Architecture, Algorithm Design</p>
      `
    }
  },
  {
    id: 'sales',
    name: '销售经理',
    icon: 'TrendingUp',
    keywords: ['B2B销售', '商务谈判', '客户关系管理', 'CRM', '营收增长'],
    content: {
      cn: `
        <h1>[姓名]</h1>
        <p>电话：138-0000-0000 | 邮箱：name@example.com | 城市：上海</p>
        <h2>个人总结</h2><hr />
        <p>具备7年B2B销售经验的资深销售经理。擅长客户关系维护、商务谈判及市场开拓。连续三年超额完成销售目标，具备敏锐的市场洞察力和卓越的团队领导力。</p>
        <h2>工作经历</h2><hr />
        <h3>销售经理 | 某知名SaaS平台</h3>
        <p><em>2021.03 - 至今</em></p>
        <ul>
          <li>负责华东区大客户开发，年度销售额突破2000万，同比增长40%。</li>
          <li>成功签约5家行业头部客户，建立长期战略合作伙伴关系。</li>
          <li>管理并指导10人销售团队，通过优化销售话术和流程，团队转化率提升25%。</li>
        </ul>
        <h3>高级销售代表 | 某科技贸易公司</h3>
        <p><em>2017.07 - 2021.02</em></p>
        <ul>
          <li>独立开拓新市场区域，半年内实现从零到百万级的营收突破。</li>
          <li>通过深度挖掘客户需求，实现老客户增购率提升30%。</li>
        </ul>
        <h2>教育背景</h2><hr />
        <p><strong>某财经大学</strong> - 市场营销 (2013 - 2017)</p>
        <h2>专业技能</h2><hr />
        <p>商务谈判、大客户管理、CRM系统、市场分析、销售预测、团队管理</p>
      `,
      en: `
        <h1>[Name]</h1>
        <p>Phone: +86 138-0000-0000 | Email: name@example.com | Location: Shanghai</p>
        <h2>Summary</h2><hr />
        <p>Senior Sales Manager with 7 years of B2B sales experience. Expert in client relationship maintenance, business negotiation, and market expansion. Consistently exceeded sales targets for three consecutive years. Strong market insight and team leadership.</p>
        <h2>Experience</h2><hr />
        <h3>Sales Manager | Renowned SaaS Platform</h3>
        <p><em>March 2021 - Present</em></p>
        <ul>
          <li>Responsible for key account development in East China, with annual sales exceeding 20M RMB, a 40% year-on-year increase.</li>
          <li>Successfully signed 5 industry-leading clients, establishing long-term strategic partnerships.</li>
          <li>Managed and mentored a sales team of 10, increasing team conversion rate by 25% through optimized sales scripts and processes.</li>
        </ul>
        <h3>Senior Sales Representative | Tech Trading Company</h3>
        <p><em>July 2017 - February 2021</em></p>
        <ul>
          <li>Independently developed new market territories, achieving revenue breakthroughs from zero to millions within six months.</li>
          <li>Achieved a 30% increase in upsell rates for existing clients by deeply mining customer needs.</li>
        </ul>
        <h2>Education</h2><hr />
        <p><strong>Finance University</strong> - B.A. in Marketing (2013 - 2017)</p>
        <h2>Skills</h2><hr />
        <p>Business Negotiation, Key Account Management, CRM Systems, Market Analysis, Sales Forecasting, Team Management</p>
      `
    }
  },
  {
    id: 'operations',
    name: '运营专家',
    icon: 'BarChart3',
    keywords: ['用户增长', '数据分析', '活动策划', 'ROI', '内容运营'],
    content: {
      cn: `
        <h1>[姓名]</h1>
        <p>电话：138-0000-0000 | 邮箱：name@example.com | 城市：深圳</p>
        <h2>个人总结</h2><hr />
        <p>5年互联网产品运营经验，精通用户增长与数据驱动运营。擅长通过数据分析发现业务增长点，策划并执行多项千万级曝光的营销活动。具备极强的跨部门沟通与项目管理能力。</p>
        <h2>工作经历</h2><hr />
        <h3>资深运营专家 | 某大型互联网平台</h3>
        <p><em>2019.10 - 至今</em></p>
        <ul>
          <li>负责用户增长策略设计，通过裂变活动实现月活（MAU）增长150万，获客成本降低40%。</li>
          <li>搭建用户生命周期管理体系，针对流失风险用户进行精准触达，留存率提升15%。</li>
          <li>主导年度大促活动运营，实现GMV同比增长60%，突破历史新高。</li>
        </ul>
        <h3>内容运营经理 | 某社交媒体公司</h3>
        <p><em>2017.06 - 2019.09</em></p>
        <ul>
          <li>负责官方账号内容策划，产出多篇10万+爆款文章，粉丝量增长50万。</li>
          <li>建立内容质量评估体系，提升用户互动率及分享率。</li>
        </ul>
        <h2>教育背景</h2><hr />
        <p><strong>某传媒大学</strong> - 新闻传播学 (2013 - 2017)</p>
        <h2>专业技能</h2><hr />
        <p>用户增长、数据分析(SQL/Tableau)、活动策划、内容运营、ROI优化、项目管理</p>
      `,
      en: `
        <h1>[Name]</h1>
        <p>Phone: +86 138-0000-0000 | Email: name@example.com | Location: Shenzhen</p>
        <h2>Summary</h2><hr />
        <p>5 years of internet product operations experience, expert in user growth and data-driven operations. Skilled in identifying business growth points through data analysis and executing marketing campaigns with 10M+ exposure. Strong cross-departmental communication and project management skills.</p>
        <h2>Experience</h2><hr />
        <h3>Senior Operations Specialist | Large Internet Platform</h3>
        <p><em>October 2019 - Present</em></p>
        <ul>
          <li>Designed user growth strategies, achieving 1.5M MAU growth through viral campaigns and reducing CAC by 40%.</li>
          <li>Built a user lifecycle management system, precisely reaching at-risk users and increasing retention by 15%.</li>
          <li>Led annual mega-sale operations, achieving a 60% year-on-year GMV growth, hitting a historical high.</li>
        </ul>
        <h3>Content Operations Manager | Social Media Company</h3>
        <p><em>June 2017 - September 2019</em></p>
        <ul>
          <li>Responsible for official account content planning, producing multiple 100k+ viral articles and growing followers by 500k.</li>
          <li>Established a content quality evaluation system, increasing user interaction and sharing rates.</li>
        </ul>
        <h2>Education</h2><hr />
        <p><strong>Communication University</strong> - B.A. in Journalism (2013 - 2017)</p>
        <h2>Skills</h2><hr />
        <p>User Growth, Data Analysis (SQL/Tableau), Campaign Planning, Content Operations, ROI Optimization, Project Management</p>
      `
    }
  },
  {
    id: 'hr',
    name: '人力资源',
    icon: 'Users',
    keywords: ['人才招聘', '绩效管理', '员工关系', '企业文化', 'OKR'],
    content: {
      cn: `
        <h1>[姓名]</h1>
        <p>电话：138-0000-0000 | 邮箱：name@example.com | 城市：广州</p>
        <h2>个人总结</h2><hr />
        <p>拥有6年人力资源全模块经验，专注于人才招聘与组织发展。擅长中高端人才猎寻及企业文化建设。具备出色的沟通协调能力和人力资源数字化管理经验。</p>
        <h2>工作经历</h2><hr />
        <h3>人力资源经理 | 某快速增长科技公司</h3>
        <p><em>2020.05 - 至今</em></p>
        <ul>
          <li>负责全公司人才招聘体系搭建，年度入职人数超300人，核心岗位到岗率100%。</li>
          <li>设计并推行绩效考核方案，通过OKR管理工具提升组织协同效率。</li>
          <li>主导企业文化升级项目，策划员工关怀活动，员工满意度调研得分提升20%。</li>
        </ul>
        <h3>招聘主管 | 某知名制造企业</h3>
        <p><em>2017.08 - 2020.04</em></p>
        <ul>
          <li>负责校招及社招渠道拓展，成功降低单人招聘成本15%。</li>
          <li>优化入职流程，提升新员工入职体验及试用期留存率。</li>
        </ul>
        <h2>教育背景</h2><hr />
        <p><strong>某师范大学</strong> - 人力资源管理 (2013 - 2017)</p>
        <h2>专业技能</h2><hr />
        <p>人才招聘、绩效管理、员工关系、企业文化、HRIS系统、劳动法、组织发展</p>
      `,
      en: `
        <h1>[Name]</h1>
        <p>Phone: +86 138-0000-0000 | Email: name@example.com | Location: Guangzhou</p>
        <h2>Summary</h2><hr />
        <p>6 years of full-module HR experience, focusing on talent acquisition and organizational development. Expert in mid-to-high-end talent hunting and corporate culture building. Excellent communication skills and experience in digital HR management.</p>
        <h2>Experience</h2><hr />
        <h3>HR Manager | Fast-growing Tech Company</h3>
        <p><em>May 2020 - Present</em></p>
        <ul>
          <li>Built the company-wide talent acquisition system, with over 300 annual hires and 100% fulfillment for core positions.</li>
          <li>Designed and implemented performance appraisal schemes, enhancing organizational synergy through OKR management tools.</li>
          <li>Led corporate culture upgrade projects and planned employee care activities, increasing employee satisfaction scores by 20%.</li>
        </ul>
        <h3>Recruitment Supervisor | Renowned Manufacturing Enterprise</h3>
        <p><em>August 2017 - April 2020</em></p>
        <ul>
          <li>Responsible for expanding campus and social recruitment channels, successfully reducing cost-per-hire by 15%.</li>
          <li>Optimized onboarding processes, improving new employee experience and probation period retention rates.</li>
        </ul>
        <h2>Education</h2><hr />
        <p><strong>Normal University</strong> - B.A. in HR Management (2013 - 2017)</p>
        <h2>Skills</h2><hr />
        <p>Talent Acquisition, Performance Management, Employee Relations, Corporate Culture, HRIS Systems, Labor Law, OD</p>
      `
    }
  },
  {
    id: 'finance',
    name: '财务主管',
    icon: 'Building2',
    keywords: ['财务分析', '预算管理', '税务筹划', '审计', 'CPA'],
    content: {
      cn: `
        <h1>[姓名]</h1>
        <p>电话：138-0000-0000 | 邮箱：name@example.com | 城市：杭州</p>
        <h2>个人总结</h2><hr />
        <p>具备8年财务管理与审计经验的资深财务主管。精通中国会计准则及税务法规，擅长财务分析、预算控制及成本优化。持有CPA证书，具备严谨的工作态度和出色的风险控制意识。</p>
        <h2>工作经历</h2><hr />
        <h3>财务主管 | 某跨国制造企业</h3>
        <p><em>2019.01 - 至今</em></p>
        <ul>
          <li>负责月度/年度财务报表编制及合并，确保财务数据的准确性与合规性。</li>
          <li>主导年度预算编制与执行监控，通过成本精细化管理，年度运营成本降低10%。</li>
          <li>负责税务筹划与合规申报，成功申请多项高新技术企业税收优惠。</li>
        </ul>
        <h3>审计员 | 某知名会计师事务所</h3>
        <p><em>2016.07 - 2018.12</em></p>
        <ul>
          <li>参与多家上市公司的年度审计项目，负责资产负债表及损益表的实质性测试。</li>
          <li>协助客户优化内部控制流程，识别并防范潜在财务风险。</li>
        </ul>
        <h2>教育背景</h2><hr />
        <p><strong>某审计大学</strong> - 会计学 (2012 - 2016)</p>
        <h2>专业技能</h2><hr />
        <p>财务分析、预算管理、税务筹划、审计、SAP/ERP、CPA、风险控制</p>
      `,
      en: `
        <h1>[Name]</h1>
        <p>Phone: +86 138-0000-0000 | Email: name@example.com | Location: Hangzhou</p>
        <h2>Summary</h2><hr />
        <p>Senior Finance Supervisor with 8 years of experience in financial management and auditing. Expert in Chinese accounting standards and tax regulations. Skilled in financial analysis, budget control, and cost optimization. CPA holder with a rigorous work attitude and excellent risk control awareness.</p>
        <h2>Experience</h2><hr />
        <h3>Finance Supervisor | Multinational Manufacturing Enterprise</h3>
        <p><em>January 2019 - Present</em></p>
        <ul>
          <li>Responsible for monthly/annual financial statement preparation and consolidation, ensuring data accuracy and compliance.</li>
          <li>Led annual budget preparation and execution monitoring, reducing annual operating costs by 10% through refined cost management.</li>
          <li>Responsible for tax planning and compliance filing, successfully applying for multiple high-tech enterprise tax incentives.</li>
        </ul>
        <h3>Auditor | Renowned Accounting Firm</h3>
        <p><em>July 2016 - December 2018</em></p>
        <ul>
          <li>Participated in annual audit projects for multiple listed companies, responsible for substantive testing of balance sheets and income statements.</li>
          <li>Assisted clients in optimizing internal control processes, identifying and preventing potential financial risks.</li>
        </ul>
        <h2>Education</h2><hr />
        <p><strong>Audit University</strong> - B.S. in Accounting (2012 - 2016)</p>
        <h2>Skills</h2><hr />
        <p>Financial Analysis, Budget Management, Tax Planning, Auditing, SAP/ERP, CPA, Risk Control</p>
      `
    }
  },
  {
    id: 'admin',
    name: '行政主管',
    icon: 'Briefcase',
    keywords: ['办公室管理', '活动策划', '供应商管理', '资产管理'],
    content: {
      cn: `
        <h1>[姓名]</h1>
        <p>电话：138-0000-0000 | 邮箱：name@example.com | 城市：成都</p>
        <h2>个人总结</h2><hr />
        <p>4年行政管理经验，擅长办公室运营、固定资产管理及大型会议统筹。具备极强的执行力和服务意识，能够高效处理复杂行政事务，确保公司后勤保障的高效运转。</p>
        <h2>工作经历</h2><hr />
        <h3>行政主管 | 某知名金融咨询公司</h3>
        <p><em>2021.06 - 至今</em></p>
        <ul>
          <li>负责500人规模办公室的日常运营管理，建立并优化行政管理制度。</li>
          <li>主导公司年度年会及各类大型商务活动的策划与执行，参与人数超800人。</li>
          <li>优化供应商管理体系，通过集中采购将行政办公成本降低15%。</li>
        </ul>
        <h3>行政助理 | 某科技研发中心</h3>
        <p><em>2019.07 - 2021.05</em></p>
        <ul>
          <li>负责固定资产登记与盘点，确保资产账实相符。</li>
          <li>协助处理证照办理、印章管理及各类公文流转。</li>
        </ul>
        <h2>教育背景</h2><hr />
        <p><strong>某综合大学</strong> - 行政管理 (2015 - 2019)</p>
        <h2>专业技能</h2><hr />
        <p>办公室管理、活动策划、固定资产管理、供应商管理、公文写作、协调沟通</p>
      `,
      en: `
        <h1>[Name]</h1>
        <p>Phone: +86 138-0000-0000 | Email: name@example.com | Location: Chengdu</p>
        <h2>Summary</h2><hr />
        <p>4 years of administrative management experience, expert in office operations, fixed asset management, and large-scale meeting coordination. Strong execution and service awareness, capable of efficiently handling complex administrative tasks to ensure smooth logistics support.</p>
        <h2>Experience</h2><hr />
        <h3>Administrative Supervisor | Renowned Financial Consulting Firm</h3>
        <p><em>June 2021 - Present</em></p>
        <ul>
          <li>Responsible for the daily operation and management of an office with 500 employees, establishing and optimizing administrative systems.</li>
          <li>Led the planning and execution of company annual meetings and various large-scale business events with 800+ participants.</li>
          <li>Optimized the supplier management system, reducing office administrative costs by 15% through centralized procurement.</li>
        </ul>
        <h3>Administrative Assistant | Tech R&D Center</h3>
        <p><em>July 2019 - May 2021</em></p>
        <ul>
          <li>Responsible for fixed asset registration and inventory, ensuring consistency between accounts and physical assets.</li>
          <li>Assisted in handling license processing, seal management, and various document flows.</li>
        </ul>
        <h2>Education</h2><hr />
        <p><strong>Comprehensive University</strong> - B.A. in Administrative Management (2015 - 2019)</p>
        <h2>Skills</h2><hr />
        <p>Office Management, Event Planning, Fixed Asset Management, Supplier Management, Document Writing, Coordination & Communication</p>
      `
    }
  }
];
